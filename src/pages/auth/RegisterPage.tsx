import { useState } from "react";
import {
  Alert,
  Anchor,
  Badge,
  Button,
  Group,
  PasswordInput,
  SegmentedControl,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import {
  IconArrowRight,
  IconGift,
  IconLock,
  IconUser,
} from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { authApi } from "../../api";
import { errorCode } from "../../api/client";
import type { Lang } from "../../api/types";
import PhoneInput from "../../components/PhoneInput";
import { useApiError } from "../../hooks/useApiError";
import { setLanguage } from "../../i18n";
import { toApiPhone } from "../../lib/format";
import { useAuth } from "../../store/auth";
import AuthLayout from "./AuthLayout";

export default function RegisterPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const setTokens = useAuth((s) => s.setTokens);
  const { message } = useApiError();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [language, setLang] = useState<Lang>(
    i18n.language === "ru" ? "ru" : "uz",
  );
  const [touched, setTouched] = useState(false);

  const errors = {
    name: !name.trim() ? t("auth.nameRequired") : null,
    phone: phone.length !== 9 ? t("auth.phoneInvalid") : null,
    password: password.length < 6 ? t("auth.passwordMin") : null,
    confirm: confirm !== password ? t("auth.passwordsMismatch") : null,
  };
  const valid = !Object.values(errors).some(Boolean);
  const show = (k: keyof typeof errors) => (touched ? errors[k] : null);

  const register = useMutation({
    mutationFn: () =>
      authApi.register({
        name: name.trim(),
        phone: toApiPhone(phone),
        password,
        language,
      }),
    onSuccess: async (res) => {
      setTokens(res);
      await setLanguage(res.user.language);
      navigate(params.get("next") || "/courses", { replace: true });
    },
  });
  const phoneTaken =
    register.error && errorCode(register.error) === "PHONE_TAKEN";

  return (
    <AuthLayout>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setTouched(true);
          if (valid) register.mutate();
        }}
      >
        <Stack gap={18}>
          <div>
            <Badge
              color="coral"
              variant="light"
              size="lg"
              leftSection={<IconGift size={14} />}
              mb="sm"
            >
              {t("home.badge")}
            </Badge>
            <Title order={1} fz={32}>
              {t("auth.registerTitle")}
            </Title>
            <Text c="dimmed" mt={6}>
              {t("auth.registerSubtitle")}
            </Text>
          </div>
          <TextInput
            size="md"
            label={t("auth.name")}
            placeholder={t("auth.namePlaceholder")}
            leftSection={<IconUser size={18} />}
            value={name}
            onChange={(e) => setName(e.currentTarget.value)}
            error={show("name")}
            autoComplete="name"
            autoFocus
          />
          <PhoneInput
            size="md"
            label={t("auth.phone")}
            value={phone}
            onChange={setPhone}
            error={show("phone")}
          />
          <Group grow align="flex-start" gap="sm">
            <PasswordInput
              size="md"
              label={t("auth.password")}
              leftSection={<IconLock size={18} />}
              value={password}
              onChange={(e) => setPassword(e.currentTarget.value)}
              error={show("password")}
              autoComplete="new-password"
            />
            <PasswordInput
              size="md"
              label={t("auth.passwordConfirm")}
              leftSection={<IconLock size={18} />}
              value={confirm}
              onChange={(e) => setConfirm(e.currentTarget.value)}
              error={show("confirm")}
              autoComplete="new-password"
            />
          </Group>
          <div>
            <Text size="sm" fw={500} mb={6}>
              {t("auth.language")}
            </Text>
            <SegmentedControl
              fullWidth
              value={language}
              onChange={(v) => setLang(v as Lang)}
              data={[
                { value: "uz", label: "O‘zbekcha" },
                { value: "ru", label: "Русский" },
              ]}
            />
          </div>
          {register.error && (
            <Alert color="error" variant="light">
              {message(register.error)}{" "}
              {phoneTaken && (
                <Anchor component={Link} to="/login" fw={600} size="sm">
                  {t("nav.login")}
                </Anchor>
              )}
            </Alert>
          )}
          <Button
            type="submit"
            size="lg"
            fullWidth
            loading={register.isPending}
            rightSection={<IconArrowRight size={18} />}
          >
            {t("auth.registerBtn")}
          </Button>
          <Text ta="center" size="sm" c="dimmed">
            {t("auth.haveAccount")}{" "}
            <Anchor component={Link} to="/login" fw={600}>
              {t("nav.login")}
            </Anchor>
          </Text>
        </Stack>
      </form>
    </AuthLayout>
  );
}
