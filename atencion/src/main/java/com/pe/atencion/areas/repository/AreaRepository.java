package com.pe.atencion.areas.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.pe.atencion.areas.entity.Area;

import java.util.List;
import java.util.Optional;

@Repository
public interface AreaRepository extends JpaRepository<Area, Long> {

    // Buscar por nombre
    Optional<Area> findByNombre(String nombre);

    Optional<Area> findByNombreIgnoreCase(String nombre);

    // Buscar áreas raíz (sin padre)
    List<Area> findByIdAreaPadreIsNullOrderByOrden();

    Page<Area> findByIdAreaPadreIsNull(Pageable pageable);

    // Buscar hijas directas de un área
    List<Area> findByIdAreaPadreOrderByOrden(Long idAreaPadre);

    // Buscar hijas ordenadas por código numérico
    List<Area> findByIdAreaPadreOrderByNumArea(Long idAreaPadre);

    // Buscar por nivel de jerarquía
    List<Area> findByNivelJerarquiaOrderByOrden(Integer nivelJerarquia);

    // Buscar por estado
    List<Area> findByEstadoOrderByOrden(String estado);

    // Buscar con filtros
    @Query("SELECT a FROM Area a WHERE " +
            "(:nombre IS NULL OR LOWER(a.nombre) LIKE LOWER(CONCAT('%', :nombre, '%'))) AND " +
            "(:tipo IS NULL OR a.tipo = :tipo) AND " +
            "(:estado IS NULL OR a.estado = :estado) AND " +
            "(:idAreaPadre IS NULL OR a.idAreaPadre = :idAreaPadre)")
    Page<Area> buscarConFiltros(
            @Param("nombre") String nombre,
            @Param("tipo") String tipo,
            @Param("estado") String estado,
            @Param("idAreaPadre") Long idAreaPadre,
            Pageable pageable);


    // Contar hijas directas
    Long countByIdAreaPadre(Long idAreaPadre);

    // Verificar si existe por nombre y padre
    boolean existsByNombreIgnoreCaseAndIdAreaPadre(String nombre, Long idAreaPadre);

    // Verificar si existe código en áreas raíz
    boolean existsByNumAreaAndIdAreaPadreIsNull(String numArea);

    // Verificar si existe código en general
    boolean existsByNumArea(String numArea);

    // Buscar por código
    Optional<Area> findByNumArea(String numArea);

    // Obtener nivel máximo de jerarquía
    @Query("SELECT MAX(a.nivelJerarquia) FROM Area a")
    Integer obtenerNivelMaximoJerarquia();

    Long countByEstado(String estado);

    @Query("SELECT DISTINCT a FROM Area a WHERE EXISTS " +
            "(SELECT 1 FROM Area h WHERE h.idAreaPadre = a.idArea)")
    List<Area> findAreasConHijas();

    @Query("SELECT a FROM Area a WHERE a.idAreaPadre = :idAreaPadre ORDER BY a.numArea DESC")
    List<Area> findTopByIdAreaPadreOrderByNumAreaDesc(@Param("idAreaPadre") Long idAreaPadre);
}
