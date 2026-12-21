package com.casb.meugado.repository;

import com.casb.meugado.model.AplicacaoVacina;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AplicacaoVacinaRepository extends JpaRepository<AplicacaoVacina, Long> {
    List<AplicacaoVacina> findByAnimalFazendaIdOrderByDataAplicacaoDesc(Long fazendaId);
    List<AplicacaoVacina> findByAnimalIdOrderByDataAplicacaoDesc(Long animalId);
}
