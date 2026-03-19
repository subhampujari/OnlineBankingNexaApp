package com.nexabank.controller;

import com.nexabank.dto.TransferRequest;
import com.nexabank.entity.Transaction;
import com.nexabank.entity.User;
import com.nexabank.service.TransferService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/transfers")
@RequiredArgsConstructor
public class TransferController {

    private final TransferService transferService;

    @PostMapping
    public ResponseEntity<Map<String, Object>> transfer(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody TransferRequest request) {

        Transaction txn = transferService.transfer(
                user,
                request.getFromAccountId(),
                request.getToAccountNumber(),
                request.getAmount(),
                request.getDescription()
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "id", txn.getId(),
                "fromAccountId", request.getFromAccountId(),
                "toAccountNumber", request.getToAccountNumber(),
                "amount", request.getAmount(),
                "status", "COMPLETED",
                "reference", txn.getReference(),
                "createdAt", txn.getCreatedAt(),
                "description", txn.getDescription() != null ? txn.getDescription() : ""
        ));
    }
}
