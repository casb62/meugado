package com.casb.meugado.dto;

import com.casb.meugado.model.Piquete;
import com.casb.meugado.model.enums.StatusPiquete;
import java.math.BigDecimal;
import java.time.LocalDate;

public record PiqueteResponseDTO(

		Long id,
	    Long fazendaId,
	    String fazendaNome,
	    String nome,
	    BigDecimal areaHa,
	    String tipoCapim,
	    BigDecimal capacidadeUa,
	    StatusPiquete status,
	    LocalDate dataInicioOcupacao
	) {
	public PiqueteResponseDTO(Piquete piquete) {
        this(
            piquete.getId(),
            piquete.getFazenda().getId(),
            piquete.getFazenda().getNome(),
            piquete.getNome(),
            piquete.getAreaHa(),
            piquete.getTipoCapim(),
            piquete.getCapacidadeUa(),
            piquete.getStatus(),
            piquete.getDataInicioOcupacao()
        );
    }
}