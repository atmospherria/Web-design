using System.Data.Common;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore.Diagnostics;

namespace Portfolio.Api;

internal static class PortfolioFailureDiagnostics
{
    private static readonly object FailureKey = new();
    private enum FailureStage { ConnectionOpen, QueryCommand, Configuration, Content, Unknown }
    private sealed record ObservedFailure(Exception Exception, FailureStage Stage);

    public static void Record(HttpContext? context, Exception exception, bool connectionOpen)
    {
        if (context is not null)
            context.Items[FailureKey] = new ObservedFailure(exception,
                connectionOpen ? FailureStage.ConnectionOpen : FailureStage.QueryCommand);
    }

    public static void Log(ILogger logger, HttpContext context, int statusCode, Exception exception)
    {
        context.Items.TryGetValue(FailureKey, out var value);
        var observed = value as ObservedFailure;
        SqlException? sqlException = null;
        var stage = FailureStage.Unknown;

        // Use the observed stage only if that exact failure propagated (possibly
        // wrapped). A recovered operation must not label a later failure.
        for (Exception? current = exception; current is not null; current = current.InnerException)
        {
            sqlException ??= current as SqlException;
            if (stage == FailureStage.Unknown)
            {
                stage = current switch
                {
                    DatabaseUnavailableException => FailureStage.Configuration,
                    InvalidPublicContentException => FailureStage.Content,
                    _ when ReferenceEquals(current, observed?.Exception) => observed!.Stage,
                    _ => FailureStage.Unknown
                };
            }
        }

        logger.LogError(
            "Request failed with status {StatusCode}. TraceId: {TraceId}; FailureStage: {FailureStage}; " +
            "ExceptionType: {ExceptionType}; InnerExceptionType: {InnerExceptionType}; " +
            "SqlExceptionType: {SqlExceptionType}; SqlNumber: {SqlNumber}; SqlState: {SqlState}",
            statusCode, context.TraceIdentifier, stage.ToString(), exception.GetType().FullName,
            exception.InnerException?.GetType().FullName, sqlException?.GetType().FullName,
            sqlException?.Number, sqlException?.State);
    }
}

internal sealed class PortfolioConnectionDiagnostics(IHttpContextAccessor requests) : DbConnectionInterceptor
{
    private static readonly object OpeningKey = new();

    public override InterceptionResult ConnectionOpening(DbConnection connection,
        ConnectionEventData eventData, InterceptionResult result)
    {
        if (requests.HttpContext is { } context)
            context.Items[OpeningKey] = eventData;
        return result;
    }

    public override ValueTask<InterceptionResult> ConnectionOpeningAsync(DbConnection connection,
        ConnectionEventData eventData, InterceptionResult result, CancellationToken cancellationToken = default) =>
        new(ConnectionOpening(connection, eventData, result));

    public override void ConnectionOpened(DbConnection connection, ConnectionEndEventData eventData) =>
        requests.HttpContext?.Items.Remove(OpeningKey);

    public override Task ConnectionOpenedAsync(DbConnection connection, ConnectionEndEventData eventData,
        CancellationToken cancellationToken = default)
    {
        ConnectionOpened(connection, eventData);
        return Task.CompletedTask;
    }

    public override void ConnectionCanceled(DbConnection connection, ConnectionEndEventData eventData) =>
        requests.HttpContext?.Items.Remove(OpeningKey);

    public override Task ConnectionCanceledAsync(DbConnection connection, ConnectionEndEventData eventData,
        CancellationToken cancellationToken = default)
    {
        ConnectionCanceled(connection, eventData);
        return Task.CompletedTask;
    }

    public override void ConnectionFailed(DbConnection connection, ConnectionErrorEventData eventData)
    {
        // EF also calls ConnectionFailed for close errors; require a matching open.
        if (requests.HttpContext is { } context &&
            context.Items.Remove(OpeningKey, out var value) && value is ConnectionEventData opening &&
            opening.ConnectionId == eventData.ConnectionId && opening.StartTime == eventData.StartTime)
        {
            PortfolioFailureDiagnostics.Record(context, eventData.Exception, connectionOpen: true);
        }
    }

    public override Task ConnectionFailedAsync(DbConnection connection, ConnectionErrorEventData eventData,
        CancellationToken cancellationToken = default)
    {
        ConnectionFailed(connection, eventData);
        return Task.CompletedTask;
    }
}

internal sealed class PortfolioCommandDiagnostics(IHttpContextAccessor requests) : DbCommandInterceptor
{
    public override void CommandFailed(DbCommand command, CommandErrorEventData eventData) =>
        PortfolioFailureDiagnostics.Record(requests.HttpContext, eventData.Exception, connectionOpen: false);

    public override Task CommandFailedAsync(DbCommand command, CommandErrorEventData eventData,
        CancellationToken cancellationToken = default)
    {
        CommandFailed(command, eventData);
        return Task.CompletedTask;
    }
}
