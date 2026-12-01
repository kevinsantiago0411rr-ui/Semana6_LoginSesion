using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Mvc;
using LoginApi.Models;
using LoginApi.Services;

namespace LoginApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class AuthController : ControllerBase
{
    public const string AuthCookieName = "Semana6.AuthCookie";
    public const string XsrfCookieName = "XSRF-TOKEN";

    private readonly ISessionService _sessionService;
    private readonly IAntiforgery _antiforgery;

    public AuthController(ISessionService sessionService, IAntiforgery antiforgery)
    {
        _sessionService = sessionService;
        _antiforgery = antiforgery;
    }

    [HttpGet("csrf")]
    public IActionResult GetCsrfToken()
    {
        var tokens = _antiforgery.GetAndStoreTokens(HttpContext);
        if (!string.IsNullOrWhiteSpace(tokens.RequestToken))
        {
            Response.Cookies.Append(XsrfCookieName, tokens.RequestToken, new CookieOptions
            {
                HttpOnly = false,
                SameSite = SameSiteMode.Lax,
                Secure = Request.IsHttps,
                Path = "/"
            });
        }

        return Ok(new { csrfToken = tokens.RequestToken });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest? request)
    {
        if (request is null ||
            string.IsNullOrWhiteSpace(request.Usuario) ||
            string.IsNullOrWhiteSpace(request.Password))
        {
            return BadRequest(new { message = "Debe ingresar usuario y contraseña." });
        }

        try
        {
            await _antiforgery.ValidateRequestAsync(HttpContext);
        }
        catch (AntiforgeryValidationException)
        {
            return StatusCode(StatusCodes.Status403Forbidden, new { message = "Token CSRF inválido o ausente." });
        }

        if (!_sessionService.ValidateCredentials(request.Usuario, request.Password, out var normalizedUser))
        {
            return Unauthorized(new { message = "Credenciales inválidas." });
        }

        var previousCookie = Request.Cookies[AuthCookieName];
        var session = _sessionService.CreateOrRegenerateSession(normalizedUser, previousCookie);

        Response.Cookies.Append(AuthCookieName, session.SessionId, new CookieOptions
        {
            HttpOnly = true,
            SameSite = SameSiteMode.Lax,
            Secure = Request.IsHttps,
            Expires = new DateTimeOffset(session.ExpiresAtUtc),
            Path = "/"
        });

        var csrfTokens = _antiforgery.GetAndStoreTokens(HttpContext);
        if (!string.IsNullOrWhiteSpace(csrfTokens.RequestToken))
        {
            Response.Cookies.Append(XsrfCookieName, csrfTokens.RequestToken, new CookieOptions
            {
                HttpOnly = false,
                SameSite = SameSiteMode.Lax,
                Secure = Request.IsHttps,
                Path = "/"
            });
        }

        return Ok(new
        {
            authenticated = true,
            usuario = session.Usuario,
            expiresAtUtc = session.ExpiresAtUtc
        });
    }

    [HttpGet("session")]
    public IActionResult ValidateSession()
    {
        var cookieValue = Request.Cookies[AuthCookieName];
        var session = _sessionService.GetValidSession(cookieValue);

        if (session is null)
        {
            return Unauthorized(new { authenticated = false, message = "Sesión no válida o expirada." });
        }

        return Ok(new
        {
            authenticated = true,
            usuario = session.Usuario,
            expiresAtUtc = session.ExpiresAtUtc
        });
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        try
        {
            await _antiforgery.ValidateRequestAsync(HttpContext);
        }
        catch (AntiforgeryValidationException)
        {
            return StatusCode(StatusCodes.Status403Forbidden, new { message = "Token CSRF inválido o ausente." });
        }

        var cookieValue = Request.Cookies[AuthCookieName];
        _sessionService.RevokeSession(cookieValue);

        Response.Cookies.Delete(AuthCookieName, new CookieOptions
        {
            HttpOnly = true,
            SameSite = SameSiteMode.Lax,
            Secure = Request.IsHttps,
            Path = "/"
        });

        return Ok(new { authenticated = false, message = "Sesión cerrada correctamente." });
    }
}
