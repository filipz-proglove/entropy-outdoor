#!/usr/bin/env bash
# Create a Cognito user and add them to a group. Cognito emails them a temporary password.
# Usage: scripts/create-user.sh <email> <group: admin|guide|member> [first name] [last name]
set -euo pipefail

email="${1:?email required}"
group="${2:?group required (admin|guide|member)}"
first="${3:-}"
last="${4:-}"
region="${AWS_REGION:-eu-west-1}"
stack="${STACK_NAME:-entropy-backend}"
profile="entropy"

pool_id=$(aws cloudformation describe-stacks --profile "$profile" --region "$region" --stack-name "$stack" \
  --query "Stacks[0].Outputs[?OutputKey=='UserPoolId'].OutputValue" --output text)

if [[ -z "$pool_id" || "$pool_id" == "None" ]]; then
  echo "No UserPoolId output on stack '$stack' in $region. Is the stack deployed?" >&2
  exit 1
fi

attrs=(Name=email,Value="$email" Name=email_verified,Value=true)
[[ -n "$first" ]] && attrs+=(Name=given_name,Value="$first")
[[ -n "$last" ]] && attrs+=(Name=family_name,Value="$last")

aws cognito-idp admin-create-user --profile "$profile" --region "$region" --user-pool-id "$pool_id" \
  --username "$email" --user-attributes "${attrs[@]}" --desired-delivery-mediums EMAIL >/dev/null

aws cognito-idp admin-add-user-to-group --profile "$profile" --region "$region" --user-pool-id "$pool_id" \
  --username "$email" --group-name "$group"

echo "Created $email in group '$group'. A temporary password was emailed to them."
