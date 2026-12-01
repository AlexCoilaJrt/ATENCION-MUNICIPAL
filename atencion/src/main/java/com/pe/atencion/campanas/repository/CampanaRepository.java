package com.pe.atencion.campanas.repository;

import com.pe.atencion.campanas.entity.Campana;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CampanaRepository extends JpaRepository<Campana, Long> {
    
    @Query("SELECT DISTINCT c FROM Campana c LEFT JOIN FETCH c.pantallas WHERE c.activo = true AND c.isGlobal = true ORDER BY c.orden ASC")
    List<Campana> findByActivoTrueGlobal();

    @Query("SELECT DISTINCT c FROM Campana c LEFT JOIN FETCH c.pantallas WHERE c.activo = true AND EXISTS (SELECT 1 FROM c.pantallas p WHERE p.id = :pantallaId) ORDER BY c.orden ASC")
    List<Campana> findByActivoTrueAndPantallaId(@Param("pantallaId") Long pantallaId);

    @Query("SELECT DISTINCT c FROM Campana c LEFT JOIN FETCH c.pantallas ORDER BY c.orden ASC")
    List<Campana> findAllWithPantallas();

    @Query("SELECT DISTINCT c FROM Campana c LEFT JOIN FETCH c.pantallas WHERE c.activo = true ORDER BY c.orden ASC")
    List<Campana> findByActivoTrue();

    @Query("SELECT DISTINCT c FROM Campana c LEFT JOIN FETCH c.pantallas WHERE c.id = :id")
    java.util.Optional<Campana> findByIdWithPantallas(@Param("id") Long id);
}
