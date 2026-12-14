package com.casb.meugado.dto;

import com.casb.meugado.model.Fazenda;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record FazendaResponseDTO(
	
	Long id,
    String nome,
    String cpfCnpjProprietario,
    String inscricaoEstadual,
    String municipio,
    String uf,
    BigDecimal areaTotalHa,
    LocalDateTime criadoEm
) {

	// Construtor auxiliar para converter Entity -> ResponseDTO
    public FazendaResponseDTO(Fazenda fazenda) {
        this(
            fazenda.getId(),
            fazenda.getNome(),
            fazenda.getCpfCnpjProprietario(),
            fazenda.getInscricaoEstadual(),
            fazenda.getMunicipio(),
            fazenda.getUf(),
            fazenda.getAreaTotalHa(),
            fazenda.getCriadoEm()
        );
    }
}
