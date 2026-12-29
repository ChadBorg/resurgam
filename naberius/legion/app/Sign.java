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
    @SuppressWarnings("deprecation")
    public static void main(String[] args) throws Exception {
        char[] word = new String(Files.readAllBytes(new File(args[3]).toPath()), StandardCharsets.UTF_8).trim().toCharArray();
        KeyStore keys = KeyStore.getInstance("PKCS12");
        try (FileInputStream in = new FileInputStream(args[2])) {
            keys.load(in, word);
        }
        ApkSigner.SignerConfig by = new ApkSigner.SignerConfig.Builder("legion", (PrivateKey) keys.getKey("legion", word), Collections.singletonList((X509Certificate) keys.getCertificate("legion")), true).build();
        new ApkSigner.Builder(Collections.singletonList(by)).setInputApk(new File(args[0])).setOutputApk(new File(args[1])).setMinSdkVersion(29)
                .setV1SigningEnabled(false).setV2SigningEnabled(true).setV3SigningEnabled(true).setV4SigningEnabled(false).setCreatedBy("Legion").build().sign();
        // a new Android looks only at v3 when it is there, one before 9 only at v2: each has to be right by itself
        ApkVerifier.Result r = look(args[1], 29, 33), old = look(args[1], 24, 27);
        if (!r.isVerified() || !r.isVerifiedUsingV3Scheme() || !old.isVerifiedUsingV2Scheme()) throw new IllegalStateException("The signature isn't right.");
        String by1 = java.util.HexFormat.of().formatHex(java.security.MessageDigest.getInstance("SHA-256").digest(r.getSignerCertificates().get(0).getEncoded()));
        // an update signed by somebody else would be refused by Android, and the owner would have to link everything anew
        File known = new File(args[4]);
        if (known.isFile() && !Files.readAllLines(known.toPath()).contains(by1)) throw new IllegalStateException("This isn't the key the app was signed with before: " + by1);
        System.out.println("signer: " + by1);
        System.out.println("signed: v2 and v3");
    }

    private static ApkVerifier.Result look(String apk, int from, int to) throws Exception {
        ApkVerifier.Result r = new ApkVerifier.Builder(new File(apk)).setMinCheckedPlatformVersion(from).setMaxCheckedPlatformVersion(to).build().verify();
        for (Object o : r.getErrors()) System.err.println("error: " + o);
        for (Object o : r.getWarnings()) System.err.println("warning: " + o);
        return r;
    }
}
