<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CheckoutRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * Financial fields (subtotal, shipping_cost, total) are intentionally never accepted from client input.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'address_id' => [
                'nullable',
                'integer',
                Rule::exists('addresses', 'id')->where(fn ($query) => $query->where('user_id', $this->user()->id)),
            ],
            'recipient_name' => ['required_without:address_id', 'nullable', 'string', 'max:120'],
            'phone' => ['required_without:address_id', 'nullable', 'string', 'max:30'],
            'address' => ['required_without:address_id', 'nullable', 'string', 'max:1000'],
            'city' => ['required_without:address_id', 'nullable', 'string', 'max:100'],
            'postal_code' => ['required_without:address_id', 'nullable', 'string', 'max:20'],
            'save_address' => ['nullable', 'boolean'],
            'payment_method' => [
                'required',
                'string',
                Rule::in(config('coffee.payment_methods', [])),
            ],
        ];
    }
}
