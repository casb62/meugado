package com.casb.meugado.dto;

import com.casb.meugado.model.Parceiro;
import com.casb.meugado.model.enums.CategoriaParceiro;
import com.casb.meugado.model.enums.TipoPessoa;

public record ParceiroResponseDTO(
    Long id,
    TipoPessoa tipoPessoa,
    String nomeRazaoSocial,
    String cpfCnpj,
    String inscricaoEstadual,
    String codigoEstabelecimento,
    Boolean ehCliente,
    Boolean ehFornecedor,
    CategoriaParceiro categoria,
    String telefone,
    String email,
    String municipio,
    String uf
) {
    public ParceiroResponseDTO(Parceiro p) {
        this(
            p.getId(),
            p.getTipoPessoa(),
            p.getNomeRazaoSocial(),
            p.getCpfCnpj(),
            p.getInscricaoEstadual(),
            p.getCodigoEstabelecimento(),
            p.getEhCliente(),
            p.getEhFornecedor(),
            p.getCategoria(),
            p.getTelefone(),
            p.getEmail(),
            p.getMunicipio(),
            p.getUf()
        );
    }
}
