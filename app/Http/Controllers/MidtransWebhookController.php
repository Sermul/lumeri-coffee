<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Services\MidtransService;
use App\Services\OrderStatusService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class MidtransWebhookController extends Controller
{
    public function __invoke(
        Request $request,
        MidtransService $midtransService,
        OrderStatusService $orderStatusService
    ): JsonResponse {
        $orderId = (string) $request->input('order_id', '');
        $statusCode = (string) $request->input('status_code', '');
        $grossAmount = (string) $request->input('gross_amount', '');
        $signatureKey = (string) $request->input('signature_key', '');
        $transactionStatus = (string) $request->input('transaction_status', '');

        if (
            $orderId === ''
            || $statusCode === ''
            || $grossAmount === ''
            || $signatureKey === ''
            || $transactionStatus === ''
        ) {
            return response()->json(['message' => 'Missing required notification fields.'], 400);
        }

        if (! $midtransService->verifySignature($orderId, $statusCode, $grossAmount, $signatureKey)) {
            Log::warning('Midtrans webhook rejected: invalid signature.', [
                'order_number' => $orderId,
                'status_code' => $statusCode,
            ]);

            return response()->json(['message' => 'Invalid signature.'], 403);
        }

        $order = Order::query()->where('order_number', $orderId)->first();

        if (! $order) {
            Log::warning('Midtrans webhook ignored: order not found.', [
                'order_number' => $orderId,
            ]);

            return response()->json(['message' => 'Order not found.'], 404);
        }

        if (! $midtransService->isAmountValid($order, $grossAmount)) {
            Log::warning('Midtrans webhook rejected: gross_amount mismatch.', [
                'order_number' => $orderId,
                'expected_total' => $order->total,
                'received_gross_amount' => $grossAmount,
            ]);

            return response()->json(['message' => 'Amount mismatch.'], 422);
        }

        $fraudStatus = $request->input('fraud_status');
        $mapped = $midtransService->mapTransactionStatus(
            $transactionStatus,
            is_string($fraudStatus) ? $fraudStatus : null,
        );

        $orderStatusService->applyMidtransNotification($order, [
            'payment_status' => $mapped['payment_status'],
            'should_cancel_order' => $mapped['should_cancel_order'],
            'transaction_id' => is_string($request->input('transaction_id'))
                ? $request->input('transaction_id')
                : null,
            'transaction_status' => $transactionStatus,
            'payment_type' => is_string($request->input('payment_type'))
                ? $request->input('payment_type')
                : null,
        ]);

        return response()->json(['message' => 'Notification processed.'], 200);
    }
}
