FROM node:24.15.0-bookworm-slim AS angular-build
WORKDIR /src/frontend

COPY frontend/package*.json ./
# This branch has no lockfile; switch to the locked install when one is present.
RUN if [ -f package-lock.json ]; then npm ci; else npm install --no-package-lock; fi

COPY frontend/angular.json frontend/tsconfig.json frontend/tsconfig.app.json ./
COPY frontend/src/ ./src/
RUN npm run build -- --configuration production \
    && test -s dist/portfolio/browser/index.html \
    && test -s dist/portfolio/browser/assets/portfolio/svg/logo-badge.svg

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS dotnet-build
WORKDIR /src/backend
COPY backend/Portfolio.Api.csproj ./
RUN dotnet restore Portfolio.Api.csproj
COPY backend/Program.cs backend/Data.cs backend/PortfolioReader.cs backend/PortfolioFailureDiagnostics.cs ./
RUN dotnet publish Portfolio.Api.csproj -c Release --no-restore -o /out

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
ENV ASPNETCORE_HTTP_PORTS=8080
EXPOSE 8080
COPY --from=dotnet-build /out/ ./
COPY --from=angular-build /src/frontend/dist/portfolio/browser/ ./wwwroot/
USER $APP_UID
ENTRYPOINT ["dotnet", "Portfolio.Api.dll"]
