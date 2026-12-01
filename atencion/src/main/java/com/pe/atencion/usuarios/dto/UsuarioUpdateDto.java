package com.pe.atencion.usuarios.dto;

import com.pe.atencion.shared.enums.UserRole;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UsuarioUpdateDto {

    @Size(max = 200)
    private String nombreCompleto;

    @Email(message = "El email no tiene un formato válido")
    private String email;

    private UserRole rol;

    private Long areaId;

    private List<Long> areasAdicionalesIds;

    private Boolean activo;

    @Size(min = 6, message = "La contraseña debe tener al menos 6 caracteres")
    private String password;
}
