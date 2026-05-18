using Microsoft.EntityFrameworkCore;
using SolicitacoesApi.Data;
using SolicitacoesApi.Models;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<AppDbContext>(opt =>
    opt.UseInMemoryDatabase("SolicitacoesDb"));

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

var app = builder.Build();

app.UseSwagger();
app.UseSwaggerUI();
app.UseCors("AllowAll");

// Seed com alguns registros pra testar
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    if (!db.Solicitacoes.Any())
    {
        db.Solicitacoes.AddRange(
            new Solicitacao { Titulo = "Compra notebook", Solicitante = "João", Status = "Pendente" },
            new Solicitacao { Titulo = "Renovar licença Office", Solicitante = "Maria", Status = "Concluída" },
            new Solicitacao { Titulo = "Reembolso de viagem", Solicitante = "Carlos", Status = "Pendente" }
        );
        db.SaveChanges();
    }
}

var statusValidos = new[] { "Pendente", "Em Andamento", "Concluída", "Cancelada" };

app.MapDelete("/solicitacoes/{id:int}", async (int id, AppDbContext db) =>
{
    var s = await db.Solicitacoes.FindAsync(id);
    if (s is null)
        return Results.NotFound();

    db.Solicitacoes.Remove(s);
    await db.SaveChangesAsync();
    return Results.NoContent();
});

app.MapPost("/solicitacoes", async (Solicitacao input, AppDbContext db) =>
{
    var erros = new List<string>();

    if (string.IsNullOrWhiteSpace(input.Titulo))
        erros.Add("O campo 'titulo' é obrigatório.");

    if (string.IsNullOrWhiteSpace(input.Status))
        erros.Add("O campo 'status' é obrigatório.");

    if (string.IsNullOrWhiteSpace(input.Solicitante))
        erros.Add("O campo 'solicitante' é obrigatório.");

    if (!string.IsNullOrWhiteSpace(input.Status) && !statusValidos.Contains(input.Status))
        erros.Add($"O 'status' deve ser um dos seguintes: {string.Join(", ", statusValidos)}.");

    if (erros.Any())
        return Results.BadRequest(new { erros });

    var nova = new Solicitacao
    {
        Titulo = input.Titulo.Trim(),
        Solicitante = input.Solicitante.Trim(),
        Status = input.Status.Trim()
    };

    db.Solicitacoes.Add(nova);
    await db.SaveChangesAsync();

    return Results.Created($"/solicitacoes/{nova.Id}", nova);
}).WithName("CriarSolicitacao").WithOpenApi();

app.MapGet("/solicitacoes", async (AppDbContext db) =>
{
    var lista = await db.Solicitacoes.OrderByDescending(s => s.Id).ToListAsync();
    return Results.Ok(lista);
});

app.MapPut("/solicitacoes/{id:int}", async (int id, Solicitacao input, AppDbContext db) =>
{
    var item = await db.Solicitacoes.FindAsync(id);
    if (item is null)
    {
        var msg = $"Solicitação {id} não encontrada";
        return Results.NotFound(new { erro = msg });
    }

    if (string.IsNullOrWhiteSpace(input.Status))
        return Results.BadRequest(new { erros = new[] { "O campo 'status' é obrigatório." } });

    if (!statusValidos.Contains(input.Status))
        return Results.BadRequest(new { erros = new[] { $"O 'status' deve ser um dos seguintes: {string.Join(", ", statusValidos)}." } });

    item.Status = input.Status.Trim();
    await db.SaveChangesAsync();

    return Results.Ok(item);
}).WithOpenApi();

app.MapGet("/solicitacoes/resumo", async (AppDbContext db) =>
{
    var pendentes = await db.Solicitacoes.CountAsync(s => s.Status == "Pendente");
    var concluidas = await db.Solicitacoes.CountAsync(s => s.Status == "Concluída");
    var total = await db.Solicitacoes.CountAsync();

    return Results.Ok(new
    {
        total,
        pendentes,
        concluidas
    });
});

app.Run();
