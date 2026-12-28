import QtQuick
import org.kde.prison as Prison

// An address as a square code for a phone's camera. Black on white, because every camera reads that.
Rectangle {
    property alias content: code.content
    color: "white"
    Prison.Barcode {
        id: code
        anchors.fill: parent                     // it brings its own white edge
        barcodeType: Prison.Barcode.QRCode; foregroundColor: "black"; backgroundColor: "white"
    }
}
