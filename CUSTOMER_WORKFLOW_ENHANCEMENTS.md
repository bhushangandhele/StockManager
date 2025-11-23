# Customer Creation Workflow Enhancements

## Feature Overview
The invoice creation process has been enhanced to robustly handle new customers. Instead of silently auto-creating a customer with just a name, the system now prompts for essential details, ensuring better data quality.

## Key Changes

### 1. New Customer Detection
*   When you enter a customer name in the invoice form, the system checks if it exists in the database.
*   If the name is new, clicking "Save Invoice" will **pause** the save process and trigger a "New Customer" popup.

### 2. Customer Details Modal
*   **Mobile Number**: A required field that accepts only 10-digit numbers.
*   **Email**: Optional field for customer email.
*   **Address**: Optional field for customer address.
*   **Validation**: The form prevents saving if the mobile number is missing or invalid.

### 3. Data Persistence
*   New customers are saved to the persistent store (localStorage) immediately upon creation.
*   The invoice is then linked to this newly created customer ID.
*   All data (Customer + Invoice) is saved securely.

### 4. User Experience
*   **Seamless Flow**: You don't need to leave the invoice page to add a customer.
*   **Instant Feedback**: Validation errors appear instantly if the phone number is incorrect.
*   **Auto-Resume**: Once the customer is added, the invoice saves automatically without needing to click "Save" again.

## Technical Implementation
*   Modified `InvoiceEditor.tsx` to include `showNewCustomerModal` state.
*   Intercepted the `handleSave` function to check for customer existence.
*   Added `handleCreateCustomer` function to validate and persist new customer data before finalizing the invoice.
