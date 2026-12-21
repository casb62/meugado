package com.casb.meugado.model;

import com.casb.meugado.model.enums.SexoAnimal;
import com.casb.meugado.model.enums.StatusAnimal;
import com.casb.meugado.model.enums.TipoOrigemAnimal;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Objects;

@Entity
@Table(name = "animais", uniqueConstraints = {
    @UniqueConstraint(name = "uq_animal_brinco_fazenda", columnNames = {"fazenda_id", "brinco"})
})
public class Animal implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "fazenda_id", nullable = false)
    private Fazenda fazenda;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "piquete_id")
    private Piquete piquete;

    @Column(nullable = false, length = 30)
    private String brinco;

    @Column(length = 60)
    private String apelido;

    @Column(nullable = false, length = 50)
    private String raca;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(nullable = false, length = 1, columnDefinition = "CHAR(1)")
    private SexoAnimal sexo;

    @Column(name = "data_nascimento", nullable = false)
    private LocalDate dataNascimento;

    @Column(name = "peso_atual_kg", precision = 8, scale = 2)
    private BigDecimal pesoAtualKg;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatusAnimal status = StatusAnimal.ATIVO;

    // Origem (Nascimento ou Compra)
    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_origem", nullable = false, length = 15)
    private TipoOrigemAnimal tipoOrigem;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "mae_id")
    private Animal mae;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pai_id")
    private Animal pai;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "fornecedor_id")
    private Parceiro fornecedor;

    @Column(name = "data_compra")
    private LocalDate dataCompra;

    @Column(name = "valor_compra", precision = 12, scale = 2)
    private BigDecimal valorCompra;

    @Column(name = "gta_entrada", length = 40)
    private String gtaEntrada;

    // Baixa (Venda ou Morte)
    @Column(name = "data_baixa")
    private LocalDate dataBaixa;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cliente_id")
    private Parceiro cliente;

    @Column(name = "valor_venda", precision = 12, scale = 2)
    private BigDecimal valorVenda;

    @Column(name = "peso_saida_kg", precision = 8, scale = 2)
    private BigDecimal pesoSaidaKg;

    @Column(name = "gta_saida", length = 40)
    private String gtaSaida;

    @Column(name = "causa_morte", length = 100)
    private String causaMorte;

    @Column(name = "observacoes_baixa", columnDefinition = "TEXT")
    private String observacoesBaixa;

    public Animal() {}

    // Getters e Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Fazenda getFazenda() { return fazenda; }
    public void setFazenda(Fazenda fazenda) { this.fazenda = fazenda; }

    public Piquete getPiquete() { return piquete; }
    public void setPiquete(Piquete piquete) { this.piquete = piquete; }

    public String getBrinco() { return brinco; }
    public void setBrinco(String brinco) { this.brinco = brinco; }

    public String getApelido() { return apelido; }
    public void setApelido(String apelido) { this.apelido = apelido; }

    public String getRaca() { return raca; }
    public void setRaca(String raca) { this.raca = raca; }

    public SexoAnimal getSexo() { return sexo; }
    public void setSexo(SexoAnimal sexo) { this.sexo = sexo; }

    public LocalDate getDataNascimento() { return dataNascimento; }
    public void setDataNascimento(LocalDate dataNascimento) { this.dataNascimento = dataNascimento; }

    public BigDecimal getPesoAtualKg() { return pesoAtualKg; }
    public void setPesoAtualKg(BigDecimal pesoAtualKg) { this.pesoAtualKg = pesoAtualKg; }

    public StatusAnimal getStatus() { return status; }
    public void setStatus(StatusAnimal status) { this.status = status; }

    public TipoOrigemAnimal getTipoOrigem() { return tipoOrigem; }
    public void setTipoOrigem(TipoOrigemAnimal tipoOrigem) { this.tipoOrigem = tipoOrigem; }

    public Animal getMae() { return mae; }
    public void setMae(Animal mae) { this.mae = mae; }

    public Animal getPai() { return pai; }
    public void setPai(Animal pai) { this.pai = pai; }

    public Parceiro getFornecedor() { return fornecedor; }
    public void setFornecedor(Parceiro fornecedor) { this.fornecedor = fornecedor; }

    public LocalDate getDataCompra() { return dataCompra; }
    public void setDataCompra(LocalDate dataCompra) { this.dataCompra = dataCompra; }

    public BigDecimal getValorCompra() { return valorCompra; }
    public void setValorCompra(BigDecimal valorCompra) { this.valorCompra = valorCompra; }

    public String getGtaEntrada() { return gtaEntrada; }
    public void setGtaEntrada(String gtaEntrada) { this.gtaEntrada = gtaEntrada; }

    public LocalDate getDataBaixa() { return dataBaixa; }
    public void setDataBaixa(LocalDate dataBaixa) { this.dataBaixa = dataBaixa; }

    public Parceiro getCliente() { return cliente; }
    public void setCliente(Parceiro cliente) { this.cliente = cliente; }

    public BigDecimal getValorVenda() { return valorVenda; }
    public void setValorVenda(BigDecimal valorVenda) { this.valorVenda = valorVenda; }

    public BigDecimal getPesoSaidaKg() { return pesoSaidaKg; }
    public void setPesoSaidaKg(BigDecimal pesoSaidaKg) { this.pesoSaidaKg = pesoSaidaKg; }

    public String getGtaSaida() { return gtaSaida; }
    public void setGtaSaida(String gtaSaida) { this.gtaSaida = gtaSaida; }

    public String getCausaMorte() { return causaMorte; }
    public void setCausaMorte(String causaMorte) { this.causaMorte = causaMorte; }

    public String getObservacoesBaixa() { return observacoesBaixa; }
    public void setObservacoesBaixa(String observacoesBaixa) { this.observacoesBaixa = observacoesBaixa; }

    @Override
    public int hashCode() { return Objects.hash(id); }

    @Override
    public boolean equals(Object obj) {
        if (this == obj) return true;
        if (obj == null || getClass() != obj.getClass()) return false;
        Animal other = (Animal) obj;
        return Objects.equals(id, other.id);
    }
}