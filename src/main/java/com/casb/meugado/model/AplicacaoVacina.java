package com.casb.meugado.model;

import jakarta.persistence.*;
import java.io.Serializable;
import java.time.LocalDate;
import java.util.Objects;

@Entity
@Table(name = "aplicacoes_vacina")
public class AplicacaoVacina implements Serializable {

    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "animal_id", nullable = false)
    private Animal animal;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vacina_id", nullable = false)
    private Vacina vacina;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    @Column(name = "data_aplicacao", nullable = false)
    private LocalDate dataAplicacao;

    @Column(name = "data_proximo_reforco")
    private LocalDate dataProximoReforco;

    @Column(name = "veterinario_responsavel", length = 100)
    private String veterinarioResponsavel;

    @Column(columnDefinition = "TEXT")
    private String observacoes;

    public AplicacaoVacina() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Animal getAnimal() { return animal; }
    public void setAnimal(Animal animal) { this.animal = animal; }

    public Vacina getVacina() { return vacina; }
    public void setVacina(Vacina vacina) { this.vacina = vacina; }

    public Usuario getUsuario() { return usuario; }
    public void setUsuario(Usuario usuario) { this.usuario = usuario; }

    public LocalDate getDataAplicacao() { return dataAplicacao; }
    public void setDataAplicacao(LocalDate dataAplicacao) { this.dataAplicacao = dataAplicacao; }

    public LocalDate getDataProximoReforco() { return dataProximoReforco; }
    public void setDataProximoReforco(LocalDate dataProximoReforco) { this.dataProximoReforco = dataProximoReforco; }

    public String getVeterinarioResponsavel() { return veterinarioResponsavel; }
    public void setVeterinarioResponsavel(String veterinarioResponsavel) { this.veterinarioResponsavel = veterinarioResponsavel; }

    public String getObservacoes() { return observacoes; }
    public void setObservacoes(String observacoes) { this.observacoes = observacoes; }

    @Override
    public int hashCode() { return Objects.hash(id); }

    @Override
    public boolean equals(Object obj) {
        if (this == obj) return true;
        if (obj == null || getClass() != obj.getClass()) return false;
        AplicacaoVacina other = (AplicacaoVacina) obj;
        return Objects.equals(id, other.id);
    }
}
