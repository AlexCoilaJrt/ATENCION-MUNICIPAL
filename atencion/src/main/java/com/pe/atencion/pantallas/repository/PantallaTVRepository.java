package com.pe.atencion.pantallas.repository;

import com.pe.atencion.pantallas.entity.PantallaTV;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PantallaTVRepository extends JpaRepository<PantallaTV, Long> {
    Optional<PantallaTV> findByNombre(String nombre);
    java.util.List<PantallaTV> findByActivoTrue();
}
