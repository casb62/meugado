package com.casb.meugado.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth
                // 1. Recursos públicos e auto-cadastro
                .requestMatchers("/login.html", "/cadastro.html", "/robots.txt", "/sitemap.xml", "/css/**", "/js/**", "/images/**", "/uploads/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/usuarios").permitAll()

                // 2. Dados do usuário logado e estatísticas do rodapé
                .requestMatchers(HttpMethod.GET, "/api/usuarios/me").authenticated()
                .requestMatchers("/api/acessos/**").authenticated()

                // 3. Início e Relatórios (Admin: Total; Veterinário e Operador: Visualizar)
                .requestMatchers("/index.html", "/relatorio.html").authenticated()
                .requestMatchers(HttpMethod.GET, "/api/relatorios/**").authenticated()

                // 4. Usuários (Admin: Total; Operador: Visualizar; Veterinário: Bloqueado)
                .requestMatchers("/usuario.html").hasAnyRole("ADMIN", "OPERADOR")
                .requestMatchers(HttpMethod.GET, "/api/usuarios/**").hasAnyRole("ADMIN", "OPERADOR")
                .requestMatchers("/api/usuarios/**").hasRole("ADMIN")

                // 5. Propriedades / Fazendas (Admin: Total; Operador: Visualizar; Veterinário: Bloqueado)
                // Obs: GET /api/fazendas liberado para carregar o seletor "Fazenda Ativa" no topo
                .requestMatchers("/propriedade.html").hasAnyRole("ADMIN", "OPERADOR")
                .requestMatchers(HttpMethod.GET, "/api/fazendas/**").authenticated()
                .requestMatchers("/api/fazendas/**").hasRole("ADMIN")

                // 6. Piquetes (Admin e Operador: Total; Veterinário: Bloqueado)
                .requestMatchers("/piquete.html").hasAnyRole("ADMIN", "OPERADOR")
                .requestMatchers(HttpMethod.GET, "/api/piquetes/**").authenticated()
                .requestMatchers("/api/piquetes/**").hasAnyRole("ADMIN", "OPERADOR")

                // 7. Animais (Admin e Operador: Total; Veterinário: Bloqueado na tela, mas lê select de vacinação)
                .requestMatchers("/animal.html").hasAnyRole("ADMIN", "OPERADOR")
                .requestMatchers(HttpMethod.GET, "/api/animais/**").authenticated()
                .requestMatchers("/api/animais/**").hasAnyRole("ADMIN", "OPERADOR")

                // 8. Vacinas (Admin e Veterinário: Total; Operador: Registrar aplicação e visualizar)
                .requestMatchers("/vacina.html").hasAnyRole("ADMIN", "VETERINARIO", "OPERADOR")
                .requestMatchers(HttpMethod.GET, "/api/vacinas/**", "/api/aplicacoes-vacina/**").authenticated()
                .requestMatchers(HttpMethod.POST, "/api/aplicacoes-vacina/**").hasAnyRole("ADMIN", "VETERINARIO", "OPERADOR")
                .requestMatchers("/api/vacinas/**", "/api/aplicacoes-vacina/**").hasAnyRole("ADMIN", "VETERINARIO")

                // 9. Parceiros (Admin: Total; Operador: Visualizar; Veterinário: Bloqueado)
                .requestMatchers("/parceiro.html").hasAnyRole("ADMIN", "OPERADOR")
                .requestMatchers(HttpMethod.GET, "/api/parceiros/**").authenticated()
                .requestMatchers("/api/parceiros/**").hasRole("ADMIN")

                // 10. Ofertas (Admin: Total; Operador: Visualizar; Veterinário: Bloqueado)
                .requestMatchers("/oferta.html").hasAnyRole("ADMIN", "OPERADOR")
                .requestMatchers(HttpMethod.GET, "/api/ofertas/**").authenticated()
                .requestMatchers("/api/ofertas/**").hasRole("ADMIN")

                // 11. Qualquer outra requisição exige autenticação
                .anyRequest().authenticated()
            )
            .formLogin(form -> form
                .loginPage("/login.html")
                .loginProcessingUrl("/login")
                .defaultSuccessUrl("/index.html", true)
                .failureUrl("/login.html?error=true")
                .permitAll()
            )
            .logout(logout -> logout
                .logoutSuccessUrl("/login.html?logout=true")
                .permitAll()
            )
            .exceptionHandling(ex -> ex
                .accessDeniedHandler((request, response, accessDeniedException) -> {
                    if (request.getRequestURI().startsWith("/api/")) {
                        response.setStatus(403);
                        response.setContentType("text/plain;charset=UTF-8");
                        response.getWriter().write("Acesso negado: seu perfil não possui permissão para esta ação.");
                    } else {
                        response.sendRedirect("/index.html?acessoNegado=true");
                    }
                })
            );

        return http.build();
    }
}
