using System.Text.Json.Serialization;

namespace SolicitacoesApi.Models;

public class Solicitacao
{
    public int Id { get; set; }

    [JsonPropertyName("status")]
    public string Status { get; set; } = "Pendente";

    [JsonPropertyName("titulo")]
    public string Titulo { get; set; } = string.Empty;

    [JsonPropertyName("solicitante")]
    public string Solicitante { get; set; } = string.Empty;
}
