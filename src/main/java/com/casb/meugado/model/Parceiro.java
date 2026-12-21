package com.casb.meugado.model;

import com.casb.meugado.model.enums.CategoriaParceiro;
import com.casb.meugado.model.enums.TipoPessoa;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.io.Serializable;
import java.util.Objects;

@Entity
@Table(name = "parceiros")
public class Parceiro implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(name = "tipo_pessoa", nullable = false, length = 2, columnDefinition = "CHAR(2)")
    private TipoPessoa tipoPessoa;

    @Column(name = "nome_razao_social", nullable = false, length = 120)
    private String nomeRazaoSocial;

    @Column(name = "cpf_cnpj", nullable = false, unique = true, length = 18)
    private String cpfCnpj;

    @Column(name = "inscricao_estadual", length = 20)
    private String inscricaoEstadual;

    @Column(name = "codigo_estabelecimento", length = 30)
    private String codigoEstabelecimento;

    @Column(name = "eh_cliente", nullable = false)
    private Boolean ehCliente = false;

    @Column(name = "eh_fornecedor", nullable = false)
    private Boolean ehFornecedor = false;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private CategoriaParceiro categoria = CategoriaParceiro.OUTRO;

    @Column(length = 20)
    private String telefone;

    @Column(length = 120)
    private String email;

    @Column(length = 80)
    private String municipio;

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(length = 2, columnDefinition = "CHAR(2)")
    private String uf;

    public Parceiro() {}

    // Getters e Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public TipoPessoa getTipoPessoa() { return tipoPessoa; }
    public void setTipoPessoa(TipoPessoa tipoPessoa) { this.tipoPessoa = tipoPessoa; }

    public String getNomeRazaoSocial() { return nomeRazaoSocial; }
    public void setNomeRazaoSocial(String nomeRazaoSocial) { this.nomeRazaoSocial = nomeRazaoSocial; }

    public String getCpfCnpj() { return cpfCnpj; }
    public void setCpfCnpj(String cpfCnpj) { this.cpfCnpj = cpfCnpj; }

    public String getInscricaoEstadual() { return inscricaoEstadual; }
    public void setInscricaoEstadual(String inscricaoEstadual) { this.inscricaoEstadual = inscricaoEstadual; }

    public String getCodigoEstabelecimento() { return codigoEstabelecimento; }
    public void setCodigoEstabelecimento(String codigoEstabelecimento) { this.codigoEstabelecimento = codigoEstabelecimento; }

    public Boolean getEhCliente() { return ehCliente; }
    public void setEhCliente(Boolean ehCliente) { this.ehCliente = ehCliente; }

    public Boolean getEhFornecedor() { return ehFornecedor; }
    public void setEhFornecedor(Boolean ehFornecedor) { this.ehFornecedor = ehFornecedor; }

    public CategoriaParceiro getCategoria() { return categoria; }
    public void setCategoria(CategoriaParceiro categoria) { this.categoria = categoria; }

    public String getTelefone() { return telefone; }
    public void setTelefone(String telefone) { this.telefone = telefone; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getMunicipio() { return municipio; }
    public void setMunicipio(String municipio) { this.municipio = municipio; }

    public String getUf() { return uf; }
    public void setUf(String uf) { this.uf = uf; }

    @Override
    public int hashCode() { return Objects.hash(id); }

    @Override
    public boolean equals(Object obj) {
        if (this == obj) return true;
        if (obj == null || getClass() != obj.getClass()) return false;
        Parceiro other = (Parceiro) obj;
        return Objects.equals(id, other.id);
    }
}