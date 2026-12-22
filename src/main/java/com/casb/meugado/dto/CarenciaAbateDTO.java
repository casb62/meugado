package com.casb.meugado.dto;

import java.time.LocalDate;

public record CarenciaAbateDTO(
    Long animalId,
    String animalBrinco,
    String animalApelido,
    String vacinaNome,
    String numeroLote,
    LocalDate dataAplicacao,
    Integer carenciaDias,
    LocalDate dataLiberacaoAbate,
    long diasRestantes,
    boolean bloqueado
) {}
