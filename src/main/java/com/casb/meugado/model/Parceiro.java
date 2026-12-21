package com.casb.meugado.model;

import jakarta.persistence.*;
import java.io.Serializable;
import java.util.Objects;

@Entity
@Table(name = "parceiros")
public class Parceiro implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "nome_razao_social", nullable = false, length = 120)
    private String nomeRazaoSocial;

    @Column(name = "eh_cliente", nullable = false)
    private Boolean ehCliente;

    @Column(name = "eh_fornecedor", nullable = false)
    private Boolean ehFornecedor;

    public Parceiro() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNomeRazaoSocial() { return nomeRazaoSocial; }
    public void setNomeRazaoSocial(String nomeRazaoSocial) { this.nomeRazaoSocial = nomeRazaoSocial; }

    public Boolean getEhCliente() { return ehCliente; }
    public void setEhCliente(Boolean ehCliente) { this.ehCliente = ehCliente; }

    public Boolean getEhFornecedor() { return ehFornecedor; }
    public void setEhFornecedor(Boolean ehFornecedor) { this.ehFornecedor = ehFornecedor; }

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