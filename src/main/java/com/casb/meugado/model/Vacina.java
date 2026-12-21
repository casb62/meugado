package com.casb.meugado.model;

import jakarta.persistence.*;
import java.io.Serializable;
import java.time.LocalDate;
import java.util.Objects;

@Entity
@Table(name = "vacinas")
public class Vacina implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "fazenda_id", nullable = false)
    private Fazenda fazenda;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "fornecedor_id")
    private Parceiro fornecedor;

    @Column(nullable = false, length = 100)
    private String nome;

    @Column(length = 80)
    private String laboratorio;

    @Column(name = "doenca_alvo", length = 80)
    private String doencaAlvo;

    @Column(nullable = false)
    private Boolean obrigatoria = false;

    @Column(name = "numero_lote", nullable = false, length = 40)
    private String numeroLote;

    @Column(name = "data_validade", nullable = false)
    private LocalDate dataValidade;

    @Column(name = "doses_estoque", nullable = false)
    private Integer dosesEstoque = 0;

    @Column(name = "carencia_abate_dias", nullable = false)
    private Integer carenciaAbateDias = 0;

    @Column(name = "intervalo_reforco_dias", nullable = false)
    private Integer intervaloReforcoDias = 0;

    public Vacina() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Fazenda getFazenda() { return fazenda; }
    public void setFazenda(Fazenda fazenda) { this.fazenda = fazenda; }

    public Parceiro getFornecedor() { return fornecedor; }
    public void setFornecedor(Parceiro fornecedor) { this.fornecedor = fornecedor; }

    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }

    public String getLaboratorio() { return laboratorio; }
    public void setLaboratorio(String laboratorio) { this.laboratorio = laboratorio; }

    public String getDoencaAlvo() { return doencaAlvo; }
    public void setDoencaAlvo(String doencaAlvo) { this.doencaAlvo = doencaAlvo; }

    public Boolean getObrigatoria() { return obrigatoria; }
    public void setObrigatoria(Boolean obrigatoria) { this.obrigatoria = obrigatoria; }

    public String getNumeroLote() { return numeroLote; }
    public void setNumeroLote(String numeroLote) { this.numeroLote = numeroLote; }

    public LocalDate getDataValidade() { return dataValidade; }
    public void setDataValidade(LocalDate dataValidade) { this.dataValidade = dataValidade; }

    public Integer getDosesEstoque() { return dosesEstoque; }
    public void setDosesEstoque(Integer dosesEstoque) { this.dosesEstoque = dosesEstoque; }

    public Integer getCarenciaAbateDias() { return carenciaAbateDias; }
    public void setCarenciaAbateDias(Integer carenciaAbateDias) { this.carenciaAbateDias = carenciaAbateDias; }

    public Integer getIntervaloReforcoDias() { return intervaloReforcoDias; }
    public void setIntervaloReforcoDias(Integer intervaloReforcoDias) { this.intervaloReforcoDias = intervaloReforcoDias; }

    @Override
    public int hashCode() { return Objects.hash(id); }

    @Override
    public boolean equals(Object obj) {
        if (this == obj) return true;
        if (obj == null || getClass() != obj.getClass()) return false;
        Vacina other = (Vacina) obj;
        return Objects.equals(id, other.id);
    }
}
