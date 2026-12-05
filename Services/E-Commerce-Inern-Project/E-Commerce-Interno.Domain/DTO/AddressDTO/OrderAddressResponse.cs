namespace E_Commerce_Interno.Domain.DTO.AddressDTO
{
    public class OrderAddressResponse
    {
        public string CityName { get; set; }
        public string AreaName { get; set; }
        public string AddressLabel { get; set; }
        public string MainAddress { get; set; }
        public string? BackUpPhoneNumber { get; set; }
    }
}
