package com.casb.meugado.model;

import jakarta.persistence.*;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Objects;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "fazendas")
public class Fazenda implements Serializable {

	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, length = 100)
	private String nome;

	@Column(name = "cpf_cnpj_proprietario", nullable = false, length = 18)
	private String cpfCnpjProprietario;

	@Column(name = "inscricao_estadual", length = 20)
	private String inscricaoEstadual;

	@Column(nullable = false, length = 80)
	private String municipio;

	@Column(nullable = false, length = 2, columnDefinition = "CHAR(2)")
	@JdbcTypeCode(SqlTypes.CHAR)
	private String uf;

	@Column(name = "area_total_ha", nullable = false, precision = 10, scale = 2)
	private BigDecimal areaTotalHa;

	@Column(name = "criado_em", nullable = false, updatable = false)
	private LocalDateTime criadoEm;

	@PrePersist
	protected void onCreate() {
		if (this.criadoEm == null) {
			this.criadoEm = LocalDateTime.now();
		}
	}

	public Fazenda() {
	}

	public Fazenda(Long id, String nome, String cpfCnpjProprietario, String inscricaoEstadual, String municipio,
			String uf, BigDecimal areaTotalHa, LocalDateTime criadoEm) {
		super();
		this.id = id;
		this.nome = nome;
		this.cpfCnpjProprietario = cpfCnpjProprietario;
		this.inscricaoEstadual = inscricaoEstadual;
		this.municipio = municipio;
		this.uf = uf;
		this.areaTotalHa = areaTotalHa;
		this.criadoEm = criadoEm;
	}

// Getters e Setters
	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public String getNome() {
		return nome;
	}

	public void setNome(String nome) {
		this.nome = nome;
	}

	public String getCpfCnpjProprietario() {
		return cpfCnpjProprietario;
	}

	public void setCpfCnpjProprietario(String cpfCnpjProprietario) {
		this.cpfCnpjProprietario = cpfCnpjProprietario;
	}

	public String getInscricaoEstadual() {
		return inscricaoEstadual;
	}

	public void setInscricaoEstadual(String inscricaoEstadual) {
		this.inscricaoEstadual = inscricaoEstadual;
	}

	public String getMunicipio() {
		return municipio;
	}

	public void setMunicipio(String municipio) {
		this.municipio = municipio;
	}

	public String getUf() {
		return uf;
	}

	public void setUf(String uf) {
		this.uf = uf;
	}

	public BigDecimal getAreaTotalHa() {
		return areaTotalHa;
	}

	public void setAreaTotalHa(BigDecimal areaTotalHa) {
		this.areaTotalHa = areaTotalHa;
	}

	public LocalDateTime getCriadoEm() {
		return criadoEm;
	}

	public void setCriadoEm(LocalDateTime criadoEm) {
		this.criadoEm = criadoEm;
	}

	@Override
	public int hashCode() {
		return Objects.hash(id);
	}

	@Override
	public boolean equals(Object obj) {
		if (this == obj)
			return true;
		if (obj == null)
			return false;
		if (getClass() != obj.getClass())
			return false;
		Fazenda other = (Fazenda) obj;
		return Objects.equals(id, other.id);
	}
}
