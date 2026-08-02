package com.kaithari.user.service;

import com.kaithari.user.dto.LoginRequest;
import com.kaithari.user.dto.RegisterRequest;
import com.kaithari.user.entity.Role;
import com.kaithari.user.entity.User;
import com.kaithari.user.exception.InvalidCredentialsException;
import com.kaithari.user.exception.UserAlreadyExistsException;
import com.kaithari.user.repository.UserRepository;
import com.kaithari.user.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * Unit tests for UserService, mocking the repository, password encoder, and JWT
 * service so these run fast with no database or Spring context needed.
 */
@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @InjectMocks
    private UserService userService;

    private RegisterRequest registerRequest;

    @BeforeEach
    void setUp() {
        registerRequest = new RegisterRequest();
        registerRequest.setFullName("Meena Weaver");
        registerRequest.setEmail("meena@kaithari.com");
        registerRequest.setPassword("pass1234");
        registerRequest.setRole(Role.WEAVER);
        registerRequest.setWeavingRegion("Erode, Tamil Nadu");
    }

    @Test
    void register_savesUser_andReturnsTokenAndRole() {
        when(userRepository.existsByEmail(registerRequest.getEmail())).thenReturn(false);
        when(passwordEncoder.encode(registerRequest.getPassword())).thenReturn("hashed-password");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User u = invocation.getArgument(0);
            u.setId(1L);
            return u;
        });
        when(jwtService.generateToken(any(User.class))).thenReturn("mock-jwt-token");

        var response = userService.register(registerRequest);

        assertThat(response.getToken()).isEqualTo("mock-jwt-token");
        assertThat(response.getRole()).isEqualTo("WEAVER");
        assertThat(response.getUserId()).isEqualTo(1L);
        verify(userRepository).save(any(User.class));
    }

    @Test
    void register_duplicateEmail_throwsUserAlreadyExistsException() {
        when(userRepository.existsByEmail(registerRequest.getEmail())).thenReturn(true);

        assertThatThrownBy(() -> userService.register(registerRequest))
                .isInstanceOf(UserAlreadyExistsException.class)
                .hasMessageContaining(registerRequest.getEmail());

        verify(userRepository, never()).save(any());
    }

    @Test
    void login_correctPassword_returnsToken() {
        User existingUser = User.builder()
                .id(2L).fullName("Buyer One").email("buyer@kaithari.com")
                .password("hashed-password").role(Role.BUYER).build();

        LoginRequest loginRequest = new LoginRequest();
        loginRequest.setEmail("buyer@kaithari.com");
        loginRequest.setPassword("rawPassword");

        when(userRepository.findByEmail(loginRequest.getEmail())).thenReturn(Optional.of(existingUser));
        when(passwordEncoder.matches(loginRequest.getPassword(), existingUser.getPassword())).thenReturn(true);
        when(jwtService.generateToken(existingUser)).thenReturn("mock-jwt-token");

        var response = userService.login(loginRequest);

        assertThat(response.getToken()).isEqualTo("mock-jwt-token");
        assertThat(response.getRole()).isEqualTo("BUYER");
    }

    @Test
    void login_wrongPassword_throwsInvalidCredentialsException() {
        User existingUser = User.builder()
                .id(2L).fullName("Buyer One").email("buyer@kaithari.com")
                .password("hashed-password").role(Role.BUYER).build();

        LoginRequest loginRequest = new LoginRequest();
        loginRequest.setEmail("buyer@kaithari.com");
        loginRequest.setPassword("wrongPassword");

        when(userRepository.findByEmail(loginRequest.getEmail())).thenReturn(Optional.of(existingUser));
        when(passwordEncoder.matches(loginRequest.getPassword(), existingUser.getPassword())).thenReturn(false);

        assertThatThrownBy(() -> userService.login(loginRequest))
                .isInstanceOf(InvalidCredentialsException.class);
    }

    @Test
    void login_unknownEmail_throwsInvalidCredentialsException() {
        LoginRequest loginRequest = new LoginRequest();
        loginRequest.setEmail("nobody@kaithari.com");
        loginRequest.setPassword("whatever");

        when(userRepository.findByEmail(loginRequest.getEmail())).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.login(loginRequest))
                .isInstanceOf(InvalidCredentialsException.class);
    }
}
