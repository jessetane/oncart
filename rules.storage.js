service firebase.storage {
  match /b/oncart.appspot.com/o {
    match /{allPaths=**} {
      allow read;
      allow write: if (
        request.auth != null && (
          (
            resource == null &&
            request.resource != null &&
            request.resource.size > 0 &&
            request.resource.size < 5 * 1024 * 1024 && (
              request.resource.contentType.matches('image/bmp') ||
              request.resource.contentType.matches('image/tiff') ||
              request.resource.contentType.matches('image/jpeg') ||
              request.resource.contentType.matches('image/png') ||
              request.resource.contentType.matches('image/svg\\+xml')
            )
          ) || (
            resource != null && (
              request.auth.uid == resource.metadata.owner ||
              request.auth.uid == resource.metadata.contributor ||
              request.auth.token.admin == true
            )
          )
        )
      )
    }
  }
}
