using System.Collections.Concurrent;
using System.Security.Cryptography;
using LoginApi.Models;

namespace LoginApi.Services;

public interface ISessionService
{
    bool ValidateCredentials(string usuario, string password, out string normalizedUser);
    SessionInfo CreateOrRegenerateSession(string usuario, string? previousSessionId);
    SessionInfo? GetValidSession(string? sessionId);
    void RevokeSession(string? sessionId);
}

public sealed class SessionService : ISessionService
{
    private readonly ConcurrentDictionary<string, SessionInfo> _sessions = new();
    private readonly string _demoUser;
    private readonly string _demoPassword;
    private readonly int _sessionMinutes;

    public SessionService(IConfiguration configuration)
    {
        _demoUser = configuration["AuthSettings:DemoUser"] ?? "admin";
        _demoPassword = configuration["AuthSettings:DemoPassword"] ?? "ClaveSegura123!";
        _sessionMinutes = int.TryParse(configuration["AuthSettings:SessionMinutes"], out var mins) && mins > 0
            ? mins
            : 30;
    }

    public bool ValidateCredentials(string usuario, string password, out string normalizedUser)
    {
        var cleanUser = (usuario ?? string.Empty).Trim();
        var cleanPass = password ?? string.Empty;

        if (string.Equals(cleanUser, _demoUser, StringComparison.OrdinalIgnoreCase) &&
            cleanPass == _demoPassword)
        {
            normalizedUser = cleanUser;
            return true;
        }

        normalizedUser = string.Empty;
        return false;
    }

    public SessionInfo CreateOrRegenerateSession(string usuario, string? previousSessionId)
    {
        if (!string.IsNullOrWhiteSpace(previousSessionId))
        {
            _sessions.TryRemove(previousSessionId, out _);
        }

        var newSession = new SessionInfo
        {
            SessionId = Convert.ToHexString(RandomNumberGenerator.GetBytes(32)),
            Usuario = usuario,
            ExpiresAtUtc = DateTime.UtcNow.AddMinutes(_sessionMinutes)
        };

        _sessions[newSession.SessionId] = newSession;
        return newSession;
    }

    public SessionInfo? GetValidSession(string? sessionId)
    {
        if (string.IsNullOrWhiteSpace(sessionId))
        {
            return null;
        }

        if (!_sessions.TryGetValue(sessionId, out var session))
        {
            return null;
        }

        if (DateTime.UtcNow >= session.ExpiresAtUtc)
        {
            _sessions.TryRemove(sessionId, out _);
            return null;
        }

        return session;
    }

    public void RevokeSession(string? sessionId)
    {
        if (!string.IsNullOrWhiteSpace(sessionId))
        {
            _sessions.TryRemove(sessionId, out _);
        }
    }
}
