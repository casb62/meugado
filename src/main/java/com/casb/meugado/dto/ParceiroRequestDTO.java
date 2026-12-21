package com.casb.meugado.dto;

import com.casb.meugado.model.enums.CategoriaParceiro;
import com.casb.meugado.model.enums.TipoPessoa;
import jakarta.validation.constraints.*;

public record ParceiroRequestDTO(

    @NotNull(message = "O tipo de pessoa (PF ou PJ) é obrigatório")
    TipoPessoa tipoPessoa,

    @NotBlank(message = "O nome ou razão social é obrigatório")
    @Size(max = 120)
    String nomeRazaoSocial,

    @NotBlank(message = "O CPF ou CNPJ é obrigatório")
    @Size(max = 18)
    String cpfCnpj,

    @Size(max = 20)
    String inscricaoEstadual,

    @Size(max = 30)
    String codigoEstabelecimento,

    @NotNull
    Boolean ehCliente,

    @NotNull
    Boolean ehFornecedor,

    @NotNull(message = "A categoria é obrigatória")
    CategoriaParceiro categoria,

    @Size(max = 20)
    String telefone,

    @Email(message = "Formato de e-mail inválido")
    @Size(max = 120)
    String email,

    @Size(max = 80)
    String municipio,

    @Size(min = 2, max = 2, message = "A UF deve ter 2 caracteres")
    String uf
) {}
