package com.casb.meugado.dto;

import com.casb.meugado.model.AplicacaoVacina;
import java.time.LocalDate;

public record AplicacaoVacinaResponseDTO(
    Long id,
    Long animalId,
    String animalBrinco,
    Long vacinaId,
    String vacinaNome,
    String numeroLote,
    Long usuarioId,
    String usuarioNome,
    LocalDate dataAplicacao,
    LocalDate dataProximoReforco,
    String veterinarioResponsavel,
    String observacoes
) {
    public AplicacaoVacinaResponseDTO(AplicacaoVacina a) {
        this(
            a.getId(),
            a.getAnimal().getId(),
            a.getAnimal().getBrinco(),
            a.getVacina().getId(),
            a.getVacina().getNome(),
            a.getVacina().getNumeroLote(),
            a.getUsuario().getId(),
            a.getUsuario().getNome(),
            a.getDataAplicacao(),
            a.getDataProximoReforco(),
            a.getVeterinarioResponsavel(),
            a.getObservacoes()
        );
    }
}
