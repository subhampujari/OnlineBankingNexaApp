package com.nexabank.controller;

import com.nexabank.entity.BankAccount;
import com.nexabank.entity.Transaction;
import com.nexabank.entity.User;
import com.nexabank.repository.TransactionRepository;
import com.nexabank.service.AccountService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/accounts")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService accountService;
    private final TransactionRepository transactionRepository;

    @GetMapping
    public ResponseEntity<List<BankAccount>> getAccounts(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(accountService.getAccountsByUser(user));
    }

    @PostMapping
    public ResponseEntity<BankAccount> createAccount(
            @AuthenticationPrincipal User user,
            @RequestBody Map<String, String> request) {
        String accountType = request.get("accountType");
        String currency = request.get("currency");
        String accountName = request.get("accountName");
        BankAccount account = accountService.createAccount(user, accountType, currency, accountName);
        return ResponseEntity.status(HttpStatus.CREATED).body(account);
    }

    @GetMapping("/{accountId}")
    public ResponseEntity<BankAccount> getAccount(
            @AuthenticationPrincipal User user,
            @PathVariable Long accountId) {
        return ResponseEntity.ok(accountService.getAccountById(accountId, user));
    }

    @GetMapping("/{accountId}/transactions")
    public ResponseEntity<Map<String, Object>> getAccountTransactions(
            @AuthenticationPrincipal User user,
            @PathVariable Long accountId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int limit) {

        BankAccount account = accountService.getAccountById(accountId, user);
        Page<Transaction> txnPage = transactionRepository.findByAccountOrderByCreatedAtDesc(
                account, PageRequest.of(page - 1, limit, Sort.by("createdAt").descending()));

        return ResponseEntity.ok(Map.of(
                "transactions", txnPage.getContent(),
                "total", txnPage.getTotalElements(),
                "page", page,
                "limit", limit,
                "totalPages", txnPage.getTotalPages()
        ));
    }
}
