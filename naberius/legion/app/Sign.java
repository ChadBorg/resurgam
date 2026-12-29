import java.io.File;
import java.io.FileInputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.security.KeyStore;
import java.security.PrivateKey;
import java.security.cert.X509Certificate;
import java.util.Collections;

import com.android.apksig.ApkSigner;
import com.android.apksig.ApkVerifier;

/** Signs the APK (v2 and v3) and checks it the way Android will. */
public class Sign {
    public static void main(String[] args) throws Exception {
        char[] word = new String(Files.readAllBytes(new File(args[3]).toPath()), StandardCharsets.UTF_8).trim().toCharArray();
        KeyStore keys = KeyStore.getInstance("PKCS12");
        try (FileInputStream in = new FileInputStream(args[2])) {
            keys.load(in, word);
        }
        ApkSigner.SignerConfig by = new ApkSigner.SignerConfig.Builder("legion", (PrivateKey) keys.getKey("legion", word), Collections.singletonList((X509Certificate) keys.getCertificate("legion"))).build();
        new ApkSigner.Builder(Collections.singletonList(by)).setInputApk(new File(args[0])).setOutputApk(new File(args[1])).setMinSdkVersion(29)
                .setV1SigningEnabled(false).setV2SigningEnabled(true).setV3SigningEnabled(true).setV4SigningEnabled(false).setCreatedBy("Legion").build().sign();
        ApkVerifier.Result r = new ApkVerifier.Builder(new File(args[1])).setMinCheckedPlatformVersion(29).build().verify();
        for (Object o : r.getErrors()) System.err.println("error: " + o);
        for (Object o : r.getWarnings()) System.err.println("warning: " + o);
        if (!r.isVerified() || !r.isVerifiedUsingV2Scheme() || !r.isVerifiedUsingV3Scheme()) throw new IllegalStateException("The signature isn't right.");
        System.out.println("signed: v2 " + r.isVerifiedUsingV2Scheme() + ", v3 " + r.isVerifiedUsingV3Scheme());
    }
}
