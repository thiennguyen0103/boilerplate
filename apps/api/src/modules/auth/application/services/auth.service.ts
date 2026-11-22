import { GetCurrentUserUseCase } from '../use-cases/get-current-user/get-current-user.use-case';
import {
  ConfirmEmailVerificationInput,
  ConfirmEmailVerificationUseCase,
} from '../use-cases/confirm-email-verification/confirm-email-verification.use-case';
import {
  ForgotPasswordInput,
  ForgotPasswordUseCase,
} from '../use-cases/forgot-password/forgot-password.use-case';
import {
  GoogleLoginInput,
  GoogleLoginUseCase,
} from '../use-cases/google-login/google-login.use-case';
import {
  LinkGoogleAccountInput,
  LinkGoogleAccountUseCase,
} from '../use-cases/link-google-account/link-google-account.use-case';
import { ListSessionsUseCase } from '../use-cases/list-sessions/list-sessions.use-case';
import { LoginInput, LoginUseCase } from '../use-cases/login/login.use-case';
import {
  LogoutAllInput,
  LogoutAllUseCase,
} from '../use-cases/logout-all/logout-all.use-case';
import {
  LogoutInput,
  LogoutUseCase,
} from '../use-cases/logout/logout.use-case';
import {
  RefreshInput,
  RefreshUseCase,
} from '../use-cases/refresh/refresh.use-case';
import {
  RegisterInput,
  RegisterUseCase,
} from '../use-cases/register/register.use-case';
import {
  RequestEmailVerificationInput,
  RequestEmailVerificationUseCase,
} from '../use-cases/request-email-verification/request-email-verification.use-case';
import {
  ResetPasswordInput,
  ResetPasswordUseCase,
} from '../use-cases/reset-password/reset-password.use-case';
import { RevokeOtherSessionsUseCase } from '../use-cases/revoke-other-sessions/revoke-other-sessions.use-case';
import { RevokeSessionUseCase } from '../use-cases/revoke-session/revoke-session.use-case';
import { UnlinkGoogleAccountUseCase } from '../use-cases/unlink-google-account/unlink-google-account.use-case';

export class AuthService {
  constructor(
    private readonly registerUseCase: RegisterUseCase,
    private readonly loginUseCase: LoginUseCase,
    private readonly googleLoginUseCase: GoogleLoginUseCase,
    private readonly refreshUseCase: RefreshUseCase,
    private readonly logoutUseCase: LogoutUseCase,
    private readonly logoutAllUseCase: LogoutAllUseCase,
    private readonly getCurrentUserUseCase: GetCurrentUserUseCase,
    private readonly listSessionsUseCase: ListSessionsUseCase,
    private readonly revokeSessionUseCase: RevokeSessionUseCase,
    private readonly revokeOtherSessionsUseCase: RevokeOtherSessionsUseCase,
    private readonly linkGoogleAccountUseCase: LinkGoogleAccountUseCase,
    private readonly unlinkGoogleAccountUseCase: UnlinkGoogleAccountUseCase,
    private readonly requestEmailVerificationUseCase: RequestEmailVerificationUseCase,
    private readonly confirmEmailVerificationUseCase: ConfirmEmailVerificationUseCase,
    private readonly forgotPasswordUseCase: ForgotPasswordUseCase,
    private readonly resetPasswordUseCase: ResetPasswordUseCase,
  ) {}

  register(input: RegisterInput) {
    return this.registerUseCase.execute(input);
  }

  login(input: LoginInput) {
    return this.loginUseCase.execute(input);
  }

  googleLogin(input: GoogleLoginInput) {
    return this.googleLoginUseCase.execute(input);
  }

  refresh(input: RefreshInput) {
    return this.refreshUseCase.execute(input);
  }

  logout(input: LogoutInput) {
    return this.logoutUseCase.execute(input);
  }

  logoutAll(input: LogoutAllInput) {
    return this.logoutAllUseCase.execute(input);
  }

  getMe(userId: string) {
    return this.getCurrentUserUseCase.execute(userId);
  }

  listSessions(input: { userId: string; currentSessionId: string }) {
    return this.listSessionsUseCase.execute(input);
  }

  revokeSession(input: { userId: string; sessionId: string }) {
    return this.revokeSessionUseCase.execute(input);
  }

  revokeOtherSessions(input: { userId: string; currentSessionId: string }) {
    return this.revokeOtherSessionsUseCase.execute(input);
  }

  linkGoogle(input: LinkGoogleAccountInput) {
    return this.linkGoogleAccountUseCase.execute(input);
  }

  unlinkGoogle(userId: string) {
    return this.unlinkGoogleAccountUseCase.execute(userId);
  }

  requestEmailVerification(input: RequestEmailVerificationInput) {
    return this.requestEmailVerificationUseCase.execute(input);
  }

  confirmEmailVerification(input: ConfirmEmailVerificationInput) {
    return this.confirmEmailVerificationUseCase.execute(input);
  }

  forgotPassword(input: ForgotPasswordInput) {
    return this.forgotPasswordUseCase.execute(input);
  }

  resetPassword(input: ResetPasswordInput) {
    return this.resetPasswordUseCase.execute(input);
  }
}
