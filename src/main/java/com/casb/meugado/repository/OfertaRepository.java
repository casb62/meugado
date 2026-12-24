package com.casb.meugado.repository;

import com.casb.meugado.model.Oferta;
import com.casb.meugado.model.enums.StatusOferta;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface OfertaRepository extends JpaRepository<Oferta, Long> {
    List<Oferta> findAllByOrderByCriadoEmDesc();
    List<Oferta> findByStatusOrderByCriadoEmDesc(StatusOferta status);
    List<Oferta> findByFazendaIdOrderByCriadoEmDesc(Long fazendaId);
}