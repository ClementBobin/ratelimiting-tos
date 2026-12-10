FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY ["TOS.RateLimiting.csproj", "."]
RUN dotnet restore "TOS.RateLimiting.csproj"

COPY . .
RUN dotnet publish "TOS.RateLimiting.csproj" -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
ENV ASPNETCORE_HTTP_PORTS=8080
EXPOSE 8080

COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "TOS.RateLimiting.dll"]