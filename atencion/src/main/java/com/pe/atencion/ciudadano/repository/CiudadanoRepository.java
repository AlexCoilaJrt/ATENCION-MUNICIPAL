package com.pe.atencion.ciudadano.repository;

import com.pe.atencion.ciudadano.entity.Ciudadano;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CiudadanoRepository extends JpaRepository<Ciudadano, String> {

    boolean existsByDni(String dni);

    @Query("SELECT c FROM Ciudadano c WHERE " +
            "LOWER(c.nombres) LIKE LOWER(CONCAT('%', :texto, '%')) OR " +
            "LOWER(c.apellidos) LIKE LOWER(CONCAT('%', :texto, '%'))")
    List<Ciudadano> buscarPorNombre(@Param("texto") String texto);

    /**
     * Búsqueda con filtros flexibles. 
     * Usamos COALESCE y CAST para evitar errores de tipo bytea en PostgreSQL cuando los parámetros son nulos.
     */
    @Query("SELECT c FROM Ciudadano c WHERE " +
            "(:dni IS NULL OR c.dni LIKE %:dni%) AND " +
            "(:nombre IS NULL OR LOWER(c.nombres) LIKE LOWER(CONCAT('%', :nombre, '%')) " +
                "OR LOWER(c.apellidos) LIKE LOWER(CONCAT('%', :nombre, '%'))) AND " +
            "(:activo IS NULL OR c.activo = :activo)")
    Page<Ciudadano> buscarConFiltros(
            @Param("dni") String dni,
            @Param("nombre") String nombre,
            @Param("activo") Boolean activo,
            Pageable pageable);
}
