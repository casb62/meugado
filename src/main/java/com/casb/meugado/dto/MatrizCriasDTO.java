package com.casb.meugado.dto;

import java.time.LocalDate;
import java.util.List;

public record MatrizCriasDTO(
    Long id,
    String brinco,
    String apelido,
    String raca,
    LocalDate dataNascimento,
    String idadeFormatada,
    String status,
    long totalCrias,
    long criasMachos,
    long criasFemeas,
    List<String> brincosCrias
) {}
