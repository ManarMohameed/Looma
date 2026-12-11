package com.looma.looma.config;

// ========================================
// Imports
// ========================================

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;

import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;

import org.springframework.web.server.ResponseStatusException;


// ========================================
// Global API Exception Handler
// ========================================

/*
 * Handles exceptions across all REST controllers.
 *
 * All errors are returned using the same JSON format:
 * {
 *     "status": 400,
 *     "error": "Bad Request",
 *     "message": "Error description"
 * }
 */

@RestControllerAdvice
public class ApiExceptionHandler {


    // ========================================
    // Handle HTTP Status Exceptions
    // ========================================

    /*
     * Handles exceptions that contain an HTTP status code.
     * Returns the status code and its associated error message.
     */
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, Object>> handleStatus(
            ResponseStatusException ex) {

        return build(ex.getStatusCode(), ex.getReason());
    }


    // ========================================
    // Handle Validation Errors
    // ========================================

    /*
     * Handles validation errors when request data
     * does not satisfy the defined validation rules.
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(
            MethodArgumentNotValidException ex) {

        // Collect all field validation errors into one message
        String message = ex.getBindingResult()
                .getFieldErrors()
                .stream()
                .map(error ->
                        error.getField() + ": " + error.getDefaultMessage())
                .collect(Collectors.joining(", "));

        return build(HttpStatus.BAD_REQUEST, message);
    }


    // ========================================
    // Handle Missing Request Parameters
    // ========================================

    /*
     * Handles requests that are missing a required parameter.
     */
    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<Map<String, Object>> handleMissingParam(
            MissingServletRequestParameterException ex) {

        return build(
                HttpStatus.BAD_REQUEST,
                "Missing parameter: " + ex.getParameterName()
        );
    }


    // ========================================
    // Handle Missing Request Parts
    // ========================================

    /*
     * Handles requests where a required multipart field,
     * such as an uploaded image, is missing.
     */
    @ExceptionHandler(MissingServletRequestPartException.class)
    public ResponseEntity<Map<String, Object>> handleMissingPart(
            MissingServletRequestPartException ex) {

        return build(
                HttpStatus.BAD_REQUEST,
                "Missing file field: " + ex.getRequestPartName()
        );
    }


    // ========================================
    // Handle Invalid Parameter Types
    // ========================================

    /*
     * Handles cases where a request parameter has
     * an incorrect data type or format.
     */
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<Map<String, Object>> handleTypeMismatch(
            MethodArgumentTypeMismatchException ex) {

        return build(
                HttpStatus.BAD_REQUEST,
                "Invalid value for " + ex.getName()
        );
    }


    // ========================================
    // Handle Invalid Request Body
    // ========================================

    /*
     * Handles unreadable or missing request bodies,
     * such as invalid JSON data.
     */
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, Object>> handleUnreadable(
            HttpMessageNotReadableException ex) {

        return build(
                HttpStatus.BAD_REQUEST,
                "Invalid or missing request body"
        );
    }


    // ========================================
    // Handle Maximum Upload Size Exceeded
    // ========================================

    /*
     * Handles uploaded files that exceed the
     * configured maximum upload size.
     */
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, Object>> handleTooLarge(
            MaxUploadSizeExceededException ex) {

        return build(
                HttpStatus.PAYLOAD_TOO_LARGE,
                "Image is too large (max 5MB)"
        );
    }


    // ========================================
    // Build Standard Error Response
    // ========================================

    /*
     * Creates a unified JSON error response.
     *
     * The response contains:
     * 1. HTTP status code.
     * 2. HTTP status description.
     * 3. Custom error message.
     */
    private ResponseEntity<Map<String, Object>> build(
            HttpStatusCode status,
            String message) {

        // Resolve the HTTP status to get its description
        HttpStatus resolved = HttpStatus.resolve(status.value());

        // Use LinkedHashMap to preserve the response field order
        Map<String, Object> body = new LinkedHashMap<>();

        body.put("status", status.value());
        body.put("error",
                resolved != null ? resolved.getReasonPhrase() : "Error");
        body.put("message", message);

        return ResponseEntity.status(status).body(body);
    }

}
