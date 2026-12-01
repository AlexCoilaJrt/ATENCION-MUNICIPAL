package com.pe.atencion.usuarios.repository;

import com.pe.atencion.shared.enums.UserRole;
import com.pe.atencion.usuarios.entity.Usuario;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    Optional<Usuario> findByEmail(String email);

    boolean existsByEmail(String email);

    List<Usuario> findByAreaId(Long areaId);

    List<Usuario> findByRol(UserRole rol);

    List<Usuario> findByActivo(boolean activo);

    Page<Usuario> findByActivo(boolean activo, Pageable pageable);

    @Query("SELECT u FROM Usuario u WHERE " +
            "(:nombre IS NULL OR LOWER(u.nombreCompleto) LIKE LOWER(CONCAT('%', :nombre, '%'))) AND " +
            "(:email IS NULL OR LOWER(u.email) LIKE LOWER(CONCAT('%', :email, '%'))) AND " +
            "(:rol IS NULL OR u.rol = :rol) AND " +
            "(:activo IS NULL OR u.activo = :activo) AND " +
            "(:areaId IS NULL OR u.areaId = :areaId)")
    Page<Usuario> buscarConFiltros(
            @Param("nombre") String nombre,
            @Param("email") String email,
            @Param("rol") UserRole rol,
            @Param("activo") Boolean activo,
            @Param("areaId") Long areaId,
            Pageable pageable);

    Long countByRol(UserRole rol);

    Long countByActivo(boolean activo);
}
