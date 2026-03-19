package com.nexabank.service;

import com.nexabank.entity.BankAccount;
import com.nexabank.entity.Notification;
import com.nexabank.entity.Transaction;
import com.nexabank.entity.User;
import com.nexabank.exception.BadRequestException;
import com.nexabank.exception.NotFoundException;
import com.nexabank.kafka.KafkaProducerService;
import com.nexabank.kafka.TransactionEvent;
import com.nexabank.repository.BankAccountRepository;
import com.nexabank.repository.NotificationRepository;
import com.nexabank.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Random;

@Service
@RequiredArgsConstructor
public class TransferService {

    private final BankAccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final NotificationRepository notificationRepository;
    private final KafkaProducerService kafkaProducerService;

    @Transactional
    public Transaction transfer(User user, Long fromAccountId, String toAccountNumber,
                                BigDecimal amount, String description) {
        BankAccount fromAccount = accountRepository.findById(fromAccountId)
                .orElseThrow(() -> new NotFoundException("Source account not found"));

        if (!fromAccount.getUser().getId().equals(user.getId())) {
            throw new NotFoundException("Source account not found");
        }

        if (fromAccount.getStatus() != BankAccount.AccountStatus.ACTIVE) {
            throw new BadRequestException("Source account is not active");
        }

        if (fromAccount.getBalance().compareTo(amount) < 0) {
            throw new BadRequestException("Insufficient funds");
        }

        BankAccount toAccount = accountRepository.findByAccountNumber(toAccountNumber)
                .orElseThrow(() -> new NotFoundException("Destination account not found"));

        if (toAccount.getId().equals(fromAccountId)) {
            throw new BadRequestException("Cannot transfer to same account");
        }

        String reference = generateReference();

        BigDecimal newFromBalance = fromAccount.getBalance().subtract(amount);
        BigDecimal newToBalance = toAccount.getBalance().add(amount);

        fromAccount.setBalance(newFromBalance);
        toAccount.setBalance(newToBalance);
        accountRepository.save(fromAccount);
        accountRepository.save(toAccount);

        String txnDescription = description != null ? description : "Transfer to " + toAccountNumber;

        Transaction debitTxn = Transaction.builder()
                .account(fromAccount)
                .type(Transaction.TransactionType.DEBIT)
                .amount(amount)
                .description(txnDescription)
                .category("transfer")
                .status(Transaction.TransactionStatus.COMPLETED)
                .reference(reference)
                .balanceAfter(newFromBalance)
                .merchantName("NexaBank Transfer")
                .relatedAccountId(toAccount.getId())
                .build();
        debitTxn = transactionRepository.save(debitTxn);

        Transaction creditTxn = Transaction.builder()
                .account(toAccount)
                .type(Transaction.TransactionType.CREDIT)
                .amount(amount)
                .description("Transfer from " + fromAccount.getAccountNumber())
                .category("transfer")
                .status(Transaction.TransactionStatus.COMPLETED)
                .reference(reference)
                .balanceAfter(newToBalance)
                .merchantName("NexaBank Transfer")
                .relatedAccountId(fromAccount.getId())
                .build();
        transactionRepository.save(creditTxn);

        // Notifications
        notificationRepository.save(Notification.builder()
                .user(user)
                .title("Transfer Sent")
                .message(String.format("$%.2f transferred to account ending in %s. Reference: %s",
                    amount, toAccountNumber.substring(toAccountNumber.length() - 4), reference))
                .type(Notification.NotificationType.TRANSACTION)
                .build());

        if (!toAccount.getUser().getId().equals(user.getId())) {
            notificationRepository.save(Notification.builder()
                    .user(toAccount.getUser())
                    .title("Transfer Received")
                    .message(String.format("$%.2f received in your account ending in %s. Reference: %s",
                        amount, toAccountNumber.substring(toAccountNumber.length() - 4), reference))
                    .type(Notification.NotificationType.TRANSACTION)
                    .build());
        }

        // Publish Kafka event
        kafkaProducerService.sendTransactionEvent(TransactionEvent.builder()
                .eventType("TRANSFER_COMPLETED")
                .transactionId(debitTxn.getId())
                .accountId(fromAccountId)
                .userId(user.getId())
                .type(Transaction.TransactionType.DEBIT)
                .amount(amount)
                .reference(reference)
                .status("COMPLETED")
                .description(txnDescription)
                .timestamp(LocalDateTime.now())
                .build());

        return debitTxn;
    }

    private String generateReference() {
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        StringBuilder ref = new StringBuilder("TXN");
        Random random = new Random();
        for (int i = 0; i < 10; i++) {
            ref.append(chars.charAt(random.nextInt(chars.length())));
        }
        return ref.toString();
    }
}
