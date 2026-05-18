using Microsoft.EntityFrameworkCore;
using SolicitacoesApi.Models;

namespace SolicitacoesApi.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Solicitacao> Solicitacoes => Set<Solicitacao>();
}
