package com.casb.meugado.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record FazendaRequestDTO(

	@NotBlank(message = "O nome da fazenda é obrigatório")
    @Size(max = 100, message = "O nome deve ter no máximo 100 caracteres")
    String nome,

    @NotBlank(message = "O CPF ou CNPJ do proprietário é obrigatório")
    @Size(max = 18, message = "O CPF/CNPJ deve ter no máximo 18 caracteres")
    String cpfCnpjProprietario,

    @Size(max = 20, message = "A inscrição estadual deve ter no máximo 20 caracteres")
    String inscricaoEstadual,

    @NotBlank(message = "O município é obrigatório")
    @Size(max = 80, message = "O município deve ter no máximo 80 caracteres")
    String municipio,

    @NotBlank(message = "A UF é obrigatória")
    @Size(min = 2, max = 2, message = "A UF deve ter exatamente 2 caracteres")
    String uf,
    
    @NotNull(message = "A área total em hectares é obrigatória")
    @Positive(message = "A área total deve ser maior que zero")
    @Digits(integer = 8, fraction = 2, message = "Formato inválido para área (máximo 8 dígitos inteiros e 2 decimais)")
    BigDecimal areaTotalHa
    
) {}
