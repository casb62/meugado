package com.casb.meugado.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "estatisticas_site")
public class EstatisticaSite {
	
	@Id
    private Integer id;

    @Column(name = "total_acessos", nullable = false)
    private Long totalAcessos;

    public EstatisticaSite() {}

    public EstatisticaSite(Integer id, Long totalAcessos) {
        this.id = id;
        this.totalAcessos = totalAcessos;
    }
    
    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public Long getTotalAcessos() { return totalAcessos; }
    public void setTotalAcessos(Long totalAcessos) { this.totalAcessos = totalAcessos; }
}