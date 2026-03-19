package com.nexabank.service;

import com.nexabank.entity.BankAccount;
import com.nexabank.entity.Notification;
import com.nexabank.entity.User;
import com.nexabank.exception.NotFoundException;
import com.nexabank.repository.BankAccountRepository;
import com.nexabank.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Random;

@Service
@RequiredArgsConstructor
public class AccountService {

    private final BankAccountRepository accountRepository;
    private final NotificationRepository notificationRepository;

    public List<BankAccount> getAccountsByUser(User user) {
        return accountRepository.findByUserOrderByCreatedAtDesc(user);
    }

    public BankAccount getAccountById(Long id, User user) {
        BankAccount account = accountRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Account not found"));
        if (!account.getUser().getId().equals(user.getId())) {
            throw new NotFoundException("Account not found");
        }
        return account;
    }

    public BankAccount getAccountByNumber(String accountNumber) {
        return accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new NotFoundException("Account not found"));
    }

    @Transactional
    public BankAccount createAccount(User user, String accountType, String currency, String accountName) {
        String accountNumber = generateUniqueAccountNumber();

        BankAccount.AccountType type = BankAccount.AccountType.valueOf(accountType.toUpperCase());

        BankAccount account = BankAccount.builder()
                .accountNumber(accountNumber)
                .accountType(type)
                .accountName(accountName != null ? accountName :
                    "My " + accountType.substring(0, 1).toUpperCase() + accountType.substring(1) + " Account")
                .currency(currency != null ? currency : "USD")
                .status(BankAccount.AccountStatus.ACTIVE)
                .user(user)
                .build();

        account = accountRepository.save(account);

        Notification notification = Notification.builder()
                .user(user)
                .title("New Account Created")
                .message(String.format("Your %s account ending in %s has been created successfully.",
                    accountType, accountNumber.substring(accountNumber.length() - 4)))
                .type(Notification.NotificationType.SUCCESS)
                .build();
        notificationRepository.save(notification);

        return account;
    }

    private String generateUniqueAccountNumber() {
        String accountNumber;
        do {
            accountNumber = "NXB" + System.currentTimeMillis() % 100000000L +
                            String.format("%04d", new Random().nextInt(10000));
        } while (accountRepository.existsByAccountNumber(accountNumber));
        return accountNumber;
    }
}
