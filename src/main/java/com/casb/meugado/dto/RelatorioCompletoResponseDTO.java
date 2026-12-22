package com.casb.meugado.dto;

import java.math.BigDecimal;
import java.util.List;

public record RelatorioCompletoResponseDTO(
    // Resumo Geral e Financeiro
    long totalAtivos,
    long totalMachos,
    long totalFemeas,
    BigDecimal percentualMachos,
    BigDecimal percentualFemeas,
    long totalVendidos,
    BigDecimal percentualVendidos,
    long totalMortos,
    BigDecimal percentualMortos,
    BigDecimal totalCompras,
    BigDecimal totalVendas,
    BigDecimal saldoFinanceiro,

    // Relatório 1 e 2
    List<FaixaEtariaDTO> estratificacao,
    List<AnimalRelatorioDTO> inventarioAtivos,

    // Relatório 3
    List<MatrizCriasDTO> matrizes,

    // Relatório 4
    List<AnimalResponseDTO> baixas,

    // Relatório 5 e 7
    List<AplicacaoVacinaResponseDTO> historicoSanitario,
    List<CarenciaAbateDTO> carenciasAbate,

    // Relatório 6 e 9
    BigDecimal areaTotalFazendaHa,
    BigDecimal areaTotalPiquetesHa,
    BigDecimal uaTotalFazenda,
    BigDecimal taxaLotacaoGeralUaHa,
    List<LotacaoPiqueteDTO> lotacaoPiquetes
) {}

