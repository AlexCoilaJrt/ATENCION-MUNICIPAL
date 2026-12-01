package com.pe.atencion.usuarios.dto;

import com.pe.atencion.shared.enums.UserRole;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UsuarioDto {

    private Long id;
    private String nombreCompleto;
    private String email;
    private UserRole rol;
    private boolean activo;
    private String ventanilla;

    // Datos del área a la que pertenece
    private Long areaId;
    private String areaNombre;
    private String areaCodigo;

    // Áreas adicionales
    private List<Long> areasAdicionalesIds;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}
