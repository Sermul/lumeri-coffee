<?php

namespace App\Http\Requests\Admin;

use App\Models\Order;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateOrderStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->isAdmin();
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'order_status' => [
                'nullable',
                'required_without:payment_status',
                'string',
                Rule::in(Order::ORDER_STATUSES),
            ],
            'payment_status' => [
                'nullable',
                'required_without:order_status',
                'string',
                Rule::in(Order::PAYMENT_STATUSES),
            ],
        ];
    }
}
