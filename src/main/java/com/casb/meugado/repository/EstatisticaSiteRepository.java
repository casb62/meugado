package com.casb.meugado.repository;

import com.casb.meugado.model.EstatisticaSite;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface EstatisticaSiteRepository extends JpaRepository<EstatisticaSite, Integer>{

}