package com.pe.atencion.usuarios.dto;

import com.pe.atencion.shared.enums.UserRole;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LoginResponseDto {

    private String token;
    @Builder.Default
    private String tipo = "Bearer";

    private Long id;
    private String nombreCompleto;
    private String email;
    private UserRole rol;
    private Long areaId;
    private String areaNombre;
    private List<String> areasAdicionalesNombres;
}
