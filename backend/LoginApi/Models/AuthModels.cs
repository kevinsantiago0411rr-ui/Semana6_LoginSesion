namespace LoginApi.Models;

public sealed class LoginRequest
{
    public string Usuario { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}

public sealed class SessionInfo
{
    public string SessionId { get; set; } = string.Empty;
    public string Usuario { get; set; } = string.Empty;
    public DateTime ExpiresAtUtc { get; set; }
}
