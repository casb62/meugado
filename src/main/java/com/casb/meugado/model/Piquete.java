package com.casb.meugado.model;

import com.casb.meugado.model.enums.StatusPiquete;
import jakarta.persistence.*;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Objects;


@Entity
@Table(name = "piquetes", uniqueConstraints = {
	    @UniqueConstraint(name = "uq_piquete_nome_fazenda", columnNames = {"fazenda_id", "nome"})
	})
public class Piquete implements Serializable {

	private static final long serialVersionUID = 1L;
	
	@Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "fazenda_id", nullable = false)
    private Fazenda fazenda;

    @Column(nullable = false, length = 60)
    private String nome;

    @Column(name = "area_ha", nullable = false, precision = 10, scale = 2)
    private BigDecimal areaHa;

    @Column(name = "tipo_capim", length = 60)
    private String tipoCapim;

    @Column(name = "capacidade_ua", precision = 10, scale = 2)
    private BigDecimal capacidadeUa;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatusPiquete status = StatusPiquete.DISPONIVEL;

    @Column(name = "data_inicio_ocupacao")
    private LocalDate dataInicioOcupacao;

    public Piquete() {}

 // Getters e Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Fazenda getFazenda() {
        return fazenda;
    }

    public void setFazenda(Fazenda fazenda) {
        this.fazenda = fazenda;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public BigDecimal getAreaHa() {
        return areaHa;
    }

    public void setAreaHa(BigDecimal areaHa) {
        this.areaHa = areaHa;
    }

    public String getTipoCapim() {
        return tipoCapim;
    }

    public void setTipoCapim(String tipoCapim) {
        this.tipoCapim = tipoCapim;
    }

    public BigDecimal getCapacidadeUa() {
        return capacidadeUa;
    }

    public void setCapacidadeUa(BigDecimal capacidadeUa) {
        this.capacidadeUa = capacidadeUa;
    }

    public StatusPiquete getStatus() {
        return status;
    }

    public void setStatus(StatusPiquete status) {
        this.status = status;
    }

    public LocalDate getDataInicioOcupacao() {
        return dataInicioOcupacao;
    }

    public void setDataInicioOcupacao(LocalDate dataInicioOcupacao) {
        this.dataInicioOcupacao = dataInicioOcupacao;
    }
    
    @Override
    public int hashCode() {
        return Objects.hash(id);
    }

    @Override
    public boolean equals(Object obj) {
        if (this == obj) return true;
        if (obj == null || getClass() != obj.getClass()) return false;
        Piquete other = (Piquete) obj;
        return Objects.equals(id, other.id);
    }
}