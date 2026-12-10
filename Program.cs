using Microsoft.AspNetCore.RateLimiting;
using TOS.RateLimiting.Extensions;
using TOS.RateLimiting.Middleware;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddDemoRateLimiting(builder.Configuration);

var app = builder.Build();

app.UseRouting();
app.UseMiddleware<TokenBucketMiddleware>();
app.UseRateLimiter();

app.MapGet("/", () => Results.Redirect("/api/demo/unlimited"));
app.MapGet("/health", () => Results.Ok(new { status = "healthy" }));
app.MapControllers();

app.Run();

public partial class Program;